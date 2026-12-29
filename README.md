# Township Price Watch

**PRACTICE BUILD, NOT A SUBMISSION.**

DevSprint India releases problem statements on 6 February 2027. Pre-built projects are prohibited. This zip is a local practice prototype only. Do not submit it to DevSprint India or Unstop.

Township Price Watch keeps local market price notes: item, unit, market, price, and date. Shoppers can search recent notes and add a new observation. No paid API key is required.

## Layout

After you unzip `02-devsprint-township-price-watch.zip`, the project root folder is `township-price-watch/`:

```
township-price-watch/
  README.md
  package.json
  server.js
  data/seed.json
  public/
```

## Run locally

Requires Node.js 18 or newer.

```
cd township-price-watch
npm install
npm start
```

There is no separate build step. Open:

- URL: http://localhost:3102
- Port: 3102

The server prints `Township Price Watch running at http://localhost:3102`.

## Demo workflow

1. The board loads seeded notes from Township Bazaar, Weekly Haat, and Corner Shop.
2. Search for `rice` to compare markets.
3. Filter by market `Weekly Haat`.
4. Add a new price note, for example tomatoes at Township Bazaar.
5. Use **Reset demo data** to restore `data/seed.json`.

Runtime edits are written to `data/store.json` on first start.

## Stop

Press Ctrl+C in the terminal that is running `npm start`.
