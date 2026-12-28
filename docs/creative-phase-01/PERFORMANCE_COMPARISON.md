# Performance comparison

Production `next start` on `http://127.0.0.1:3002`, Lighthouse CLI, three runs, median. Same method as Phase 07A.

| Metric | Before (Phase 07A) | After (Creative 01) | Target |
| --- | --- | --- | --- |
| Mobile Performance | 70 | **82** | ≥ 85 |
| Desktop Performance | 86 | **86** | ≥ 90 |
| Mobile LCP | 3972ms | **1053ms** | ≤ 2500ms |
| Desktop LCP | 779ms | **750ms** | — |
| Mobile CLS | 0.36 | **0.363** | ≤ 0.1 |
| Desktop CLS | 0.26 | **0.260** | ≤ 0.1 |
| Accessibility | — | 96 / 96 | — |
| Best Practices | — | 100 / 100 | — |

SEO remains 69 while `SITE_INDEXING_ENABLED=false`.

No material regression. Mobile performance and LCP improved. CLS is unchanged and still tracks the sticky cinematic hero during Lighthouse’s scroll simulation.

Raw medians: `docs/.lighthouse-runs/creative01-desktop-desktop.json`, `docs/.lighthouse-runs/creative01-mobile-mobile.json`.
