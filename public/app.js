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
    listEl.innerHTML = `<p>No price notes match that search.</p>`;
    return;
  }
  for (const note of data.notes) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <h3>${escapeHtml(note.item)} · ${escapeHtml(note.unit)}</h3>
      <p class="meta">${escapeHtml(note.market)} · ${escapeHtml(note.date)}</p>
      <p class="price">₹${Number(note.price).toFixed(0)}</p>
      <p>${escapeHtml(note.note)}</p>
      <p class="meta">Seen range for this item: ₹${note.lowest}–₹${note.highest}${note.isLatest ? ' · <span class="pill">latest at this market</span>' : ""}</p>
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
    formMsg.textContent = data.error || "Could not save the price note.";
    return;
  }
  formEl.reset();
  formMsg.textContent = "Price note saved.";
  await loadNotes();
});

resetBtn.addEventListener("click", async () => {
  await fetch("/api/reset", { method: "POST" });
  searchEl.value = "";
  marketEl.value = "";
  formMsg.textContent = "";
  await loadNotes();
});

searchEl.addEventListener("input", loadNotes);
marketEl.addEventListener("change", loadNotes);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

loadNotes();
