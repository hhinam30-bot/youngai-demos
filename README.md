# Northline Live Demo Wall

Live, clickable demos of a **24/7 chat assistant for home-service websites** (roofing, HVAC, cleaning, moving) that answers from the business's own FAQ and gives an instant ballpark estimate from its own price table.

**Live site:** https://hhinam30-bot.github.io/youngai-demos/

> Every business on this site is a fictional sample. Nothing is collected, stored, sent or shared — the FAQ engine, estimate calculators and lead forms all run entirely in the visitor's browser. Demo phone numbers use the `555-01xx` range.

## What is inside

| Path | What it does |
|---|---|
| `/` | Demo hub: 4 trade cards, "paste your own FAQ" tester link, how it works |
| `/roofing/` | **Northline Roofing** (sample) — 12 FAQ entries, 6 quick questions, 4-step roof replacement estimate, demo lead form |
| `/hvac/` | **Northline Heating & Air** (sample) — repair / replacement / tune-up flows with conditional steps |
| `/cleaning/` | **Northline Clean** (sample) — bedrooms, bathrooms, frequency and multi-select extras |
| `/moving/` | **Northline Movers** (sample) — home size, mile slider, packing and timing |
| `/try/` | **Paste Your FAQ Tester** — paste `Q:` / `A:` text and test the rules-only engine in the browser, with match scores |
| `/why/` | How it works, packages (Basic $79 / Standard $179 / Premium $349) and buyer FAQ |
| `/assets/` | Shared `style.css`, `engine.js` (rules engine + FAQ parser), `trades.js` (sample data + price tables), `widget.js` (chat + estimate flow), `try.js` (tester UI) |

## How it works (technical)

- **Static HTML/CSS/JS only.** No server, no build step, no external fonts, scripts or trackers, no network requests. Works on GitHub Pages, Cloudflare Pages or any static host (also as a local `file://` page).
- **Rules-only FAQ engine** (`assets/engine.js`): normalizes text, removes stopwords, maps synonyms (`cost` → `price`, `quote` → `estimate`, …), then scores each Q&A pair with IDF-weighted overlap. A match needs at least 40% confidence; below that the bot says "not covered" and offers a phone button instead of guessing.
- **Instant estimate flows** (`assets/trades.js`): each trade defines 4 steps (`range`, `choices`, `multi`) plus a `calc(answers)` function that returns `{low, high, unit, sub, breakdown, note, summary}`. All prices come from invented sample rate tables.
- **Demo lead forms**: client-side validation only; the form is replaced by a "request summary" card that states nothing was sent.

## Run locally

```bash
cd youngai-demos
python3 -m http.server 8080
# open http://localhost:8080/
```

## Deploy (GitHub Pages)

Settings → Pages → Source: **Deploy from a branch** → `main` / root. `.nojekyll` keeps the files as plain static assets.

## Notes for customization

To reuse this for a real client build, replace the sample business data, FAQ pairs and price table in `assets/trades.js` (or `assets/try.js` for the tester sample text), and point the lead form at the client's own email or webhook. Keep the "fictional sample" footer only on demos, not on a delivered build.
