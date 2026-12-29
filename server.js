const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3102;
const DATA_DIR = path.join(__dirname, "data");
const SEED = path.join(DATA_DIR, "seed.json");
const STORE = path.join(DATA_DIR, "store.json");

function load() {
  if (!fs.existsSync(STORE)) fs.copyFileSync(SEED, STORE);
  return JSON.parse(fs.readFileSync(STORE, "utf8"));
}

function save(data) {
  fs.writeFileSync(STORE, JSON.stringify(data, null, 2));
}

function latestByItemMarket(notes) {
  const map = new Map();
  for (const note of notes) {
    const key = note.item.toLowerCase() + "|" + note.market;
    const prev = map.get(key);
    if (!prev || note.date > prev.date) map.set(key, note);
  }
  return map;
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "township-price-watch", practice: true });
});

app.get("/api/notes", (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  const market = String(req.query.market || "").trim();
  const data = load();
  const latest = latestByItemMarket(data.notes);
  let notes = data.notes.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  if (market) notes = notes.filter((note) => note.market === market);
  if (q) {
    notes = notes.filter((note) =>
      [note.item, note.market, note.note, note.unit].join(" ").toLowerCase().includes(q)
    );
  }
  const markets = [...new Set(data.notes.map((note) => note.market))].sort();
  const withTrend = notes.map((note) => {
    const key = note.item.toLowerCase();
    const peers = data.notes.filter((item) => item.item.toLowerCase() === key);
    const prices = peers.map((item) => item.price);
    return {
      ...note,
      lowest: Math.min(...prices),
      highest: Math.max(...prices),
      isLatest: latest.get(note.item.toLowerCase() + "|" + note.market)?.id === note.id,
    };
  });
  res.json({ notes: withTrend, markets, total: data.notes.length });
});

app.post("/api/notes", (req, res) => {
  const item = String(req.body.item || "").trim();
  const unit = String(req.body.unit || "").trim();
  const market = String(req.body.market || "").trim();
  const price = Number(req.body.price);
  const noteText = String(req.body.note || "").trim();
  const date = String(req.body.date || "").trim() || new Date().toISOString().slice(0, 10);

  if (!item || !unit || !market || !Number.isFinite(price) || price <= 0) {
    return res.status(400).json({ error: "Item, unit, market, and a price above 0 are required." });
  }

  const data = load();
  const note = {
    id: "p" + Date.now(),
    item,
    unit,
    market,
    price,
    currency: "INR",
    date,
    note: noteText || "Local observation.",
  };
  data.notes.unshift(note);
  save(data);
  res.status(201).json(note);
});

app.post("/api/reset", (_req, res) => {
  fs.copyFileSync(SEED, STORE);
  res.json({ ok: true });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Township Price Watch running at http://localhost:${PORT}`);
});
