# Mobile / desktop performance results (Phase 06A)

**Method:** `node scripts/lighthouse-baseline.mjs <url> <label> <preset>` with `LH_RUNS=5` (mobile) unless noted.  
**Environment:** Production build, `127.0.0.1:3002`, headless Chrome.

## Mobile — `/` (`phase06a-home-mobile`)

| Run | Perf | CLS | LCP (ms) | TBT (ms) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 82 | 0.363305 | 1054.5 | 2.0 |
| 2 | 100 | 0 | 1053.8 | 4.5 |
| 3 | 82 | 0.363305 | 1056.8 | 11.0 |
| 4 | 82 | 0.363305 | 1054.3 | 7.5 |
| 5 | 82 | 0.363305 | 1053.8 | 6.5 |
| **Median** | **82** | **0.363** | **1054** | **7** |
| **Min / max** | 82 / 100 | 0 / 0.363 | 1054 / 1057 | 2 / 11 |

- Accessibility **97**, Best practices **100**, SEO **69**.

## Mobile — `/rooms` (`phase06a-rooms-mobile`)

| Run | Perf | CLS | LCP (ms) | TBT (ms) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 76 | 0.363305 | 3117.0 | 3.0 |
| 2 | 98 | 0 | 2333.2 | 27.0 |
| 3 | 76 | 0.363305 | 3120.7 | 4.5 |
| 4 | 76 | 0.363305 | 3171.7 | 34.5 |
| 5 | 76 | 0.363305 | 3066.1 | 20.5 |
| **Median** | **76** | **0.363** | **3117** | **21** |
| **Min / max** | 76 / 98 | 0 / 0.363 | 2333 / 3172 | 3 / 35 |

- Accessibility **96**, Best practices **100**, SEO **69**.
- **LCP element (qualitative):** room card / hero imagery on official-site CDN (unchanged from Phase 05).

## Mobile — `/gallery` (`phase06a-gallery-mobile`)

| Run | Perf | CLS | LCP (ms) | TBT (ms) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 69 | 0.363305 | 4003.6 | 17.0 |
| 2 | 88 | 0 | 3918.2 | 37.5 |
| 3 | 69 | 0.363305 | 3946.2 | 6.0 |
| 4 | 72 | 0.363305 | 3528.8 | 27.0 |
| 5 | 68 | 0.363305 | 4211.0 | 17.5 |
| **Median** | **69** | **0.363** | **3946** | **18** |
| **Min / max** | 68 / 88 | 0 / 0.363 | 3529 / 4211 | 6 / 38 |

## Desktop sample — `/rooms` (`phase06a-final-rooms-desktop`, 3 runs)

| Run | Perf | CLS | LCP (ms) | TBT (ms) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 100 | 0 | 283.4 | 0 |
| 2 | 85 | 0.260128 | 1006.6 | 0 |
| 3 | 100 | 0 | 283.4 | 0 |
| **Median** | **100** | **0** | **283** | **0** |

## Targets vs actual

| Target | Result |
| --- | --- |
| CLS ≤ 0.1 (consistent) | **Not met** — intermittent **0** runs, median still **0.363** on mobile heroes |
| Mobile LCP ≤ 2.5s (`/rooms`, `/gallery`) | **Not met** |
| Mobile perf ≥ 85 | **Not met** on `/rooms`/`/gallery`; `/` median **82** |
| Accessibility ≥ 95 | **Met** (96–97) |
| Loading shells delay LCP / spike TBT | **No systematic regression** — LCP medians similar to Phase 05; TBT remains low tens of ms |

## Baseline reference (pre–06A shells)

See `docs/.lighthouse-runs/phase06a-final3-*-mobile-mobile.json` for the prior 5-run batch (same 0.363 pattern on `/rooms` and `/`).