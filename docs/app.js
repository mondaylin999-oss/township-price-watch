const searchEl = document.getElementById("search");
const marketEl = document.getElementById("market");
const listEl = document.getElementById("list");
const countEl = document.getElementById("count");
const formEl = document.getElementById("priceForm");
const formMsg = document.getElementById("formMsg");
const resetBtn = document.getElementById("resetBtn");

async function loadNotes() {
  const params = new URLSearchParams();
  if (searchEl.value.trim()) params.set("q", searchEl.value.trim());
  if (marketEl.value) params.set("market", marketEl.value);
  const res = await fetch("/api/notes?" + params.toString());
  const data = await res.json();
  fillMarkets(data.markets);
  countEl.textContent = `${data.notes.length} of ${data.total} notes`;
  listEl.innerHTML = "";
  if (!data.notes.length) {
    listEl.innerHTML = `<div class="empty-state"><p>No price notes match that search.</p></div>`;
    return;
  }
  for (const note of data.notes) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card-top">
        <div>
          <div class="chip-row">
            <span class="market-chip ${marketClass(note.market)}">${escapeHtml(note.market)}</span>
            ${note.isLatest ? '<span class="pill">latest at this market</span>' : ""}
          </div>
          <h3>${escapeHtml(note.item)}</h3>
          <p class="unit">${escapeHtml(note.unit)}</p>
        </div>
        <p class="price">₹${Number(note.price).toFixed(0)}</p>
      </div>
      <p class="note">${escapeHtml(note.note)}</p>
      <div class="card-foot">
        <p class="meta">${escapeHtml(formatDate(note.date))}</p>
        <span class="range">Seen range ₹${note.lowest}–₹${note.highest}</span>
      </div>
    `;
    listEl.appendChild(card);
  }
}

function fillMarkets(markets) {
  const current = marketEl.value;
  marketEl.innerHTML = `<option value="">All markets</option>` + markets.map((market) => `<option value="${market}">${market}</option>`).join("");
  marketEl.value = current;
}

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(formEl).entries());
  const res = await fetch("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    formMsg.className = "msg err";
    formMsg.textContent = data.error || "Could not save the price note.";
    return;
  }
  formEl.reset();
  formMsg.className = "msg ok";
  formMsg.textContent = "Price note saved.";
  formMsg.scrollIntoView({ block: "nearest" });
  await loadNotes();
});

resetBtn.addEventListener("click", async () => {
  await fetch("/api/reset", { method: "POST" });
  searchEl.value = "";
  marketEl.value = "";
  formMsg.className = "msg";
  formMsg.textContent = "";
  await loadNotes();
});

searchEl.addEventListener("input", loadNotes);
marketEl.addEventListener("change", loadNotes);

function marketClass(market) {
  if (market === "Township Bazaar") return "market-bazaar";
  if (market === "Weekly Haat") return "market-haat";
  if (market === "Corner Shop") return "market-shop";
  return "market-other";
}

function formatDate(value) {
  const date = new Date(value + "T00:00:00");
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

loadNotes();
