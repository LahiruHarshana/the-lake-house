# Performance — Phase 04 sample routes

Production `http://127.0.0.1:3002`, Lighthouse 3-run median (`scripts/lighthouse-baseline.mjs`).

| Route | Preset | Perf | CLS | LCP |
| --- | --- | --- | --- | --- |
| `/about` | Desktop | **87** | 0.26 | 656 ms |
| `/gallery` | Mobile | **73** | **0.363** (footer/streaming, same class as `/rooms` 03B) | 3530 ms |

No new JS dependencies. Intro images use `preload` + `PropertyImage` priority on CMS heroes.

**Note:** `/rooms` streaming/CLS findings remain documented in Phase 03B; not altered in Phase 04.