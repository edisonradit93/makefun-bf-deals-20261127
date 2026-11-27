# PRICEPROOF — Black Friday 2026 Verified Deal Radar

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/edisonradit93/makefun-bf-deals-20261127/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/edisonradit93/makefun-bf-deals-20261127/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static, zero-dependency Black Friday 2026 deal intelligence radar built for fast, honest price verification across major retailers.

## Features

- **20 Audited Black Friday 2026 Listings** across 12 flagship tech products and 5 stores (`Amazon`, `Best Buy`, `Walmart`, `Target`, `PlayStation Direct`), verified at `2026-11-27T11:55Z`.
- **Honest Deal Verdicts**: Every listing carries a transparent verdict (`All-Time Low`, `Strong Deal`, `Routine Sale`, or `Inflated MSRP Check`) alongside its usual-price basis and editorial source attribution (`Mashable`, `Lifehacker`, `TechRadar`, `Forbes`, `Tom's Guide`, `Beebom`, `IGN`, `T3`, `Benzinga`, `PlayStation Blog`).
- **Cross-Store Comparison Panel**: Compare identical products side-by-side across retailers (e.g., Sony WH-1000XM5 at Best Buy `$169.99` vs. Amazon `$174.90`, Apple AirPods Pro 3, Apple Watch Series 12, and LG 65" 2026 OLEDs).
- **Instant Filtering & Sorting**: Search by product/store/source, filter by category, store, verdict, or minimum discount slider (`0%–55%`), and sort by Deal Score, Biggest Savings (`$`), Highest `% Off`, or Lowest Price.
- **Local Watchlist & CSV Export**: Save deals in `localStorage` and export filtered or saved deals to CSV locally.
- **URL Query View Modes**: Deep-linkable states via `?cat=...`, `?verdict=low`, `?compare=xm5`, `?store=...`, `?min=...`, and `?sort=...`.

## URL Query View Modes

| Query | View |
| --- | --- |
| `?cat=all` | All verified Black Friday 2026 deals |
| `?verdict=low` | Only verified **All-Time Low** deals |
| `?compare=xm5` | Side-by-side Sony WH-1000XM5 comparison (Best Buy `$169.99` vs. Amazon `$174.90`) |
| `?compare=airpods-pro-3` | Apple AirPods Pro 3 comparison (Amazon/Walmart `$149.00` vs. Target `$149.99`) |
| `?compare=lg-oled-65` | LG 65" 2026 OLED B6 / C6 / G6 lineup comparison |

## Architecture

- `app/index.html` — Static single-page deal radar shell (zero external scripts, stylesheets, fonts, or images).
- `app/styles.css` — Responsive editorial styling for desktop (`1280x800`) and mobile (`390x844`).
- `app/deals.js` — Verified Black Friday 2026 dataset and exact discount/savings calculator.
- `app/app.js` — Filtering, sorting, cross-store comparison, URL query synchronization, `localStorage` watchlist, and CSV export.
- `main.ts` — Copies `app/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and builds `dossier.json` via `vendor/makefun-frontend.ts`.

## Run

```bash
node --check app/deals.js && node --check app/app.js
node main.ts
```

## License

MIT
