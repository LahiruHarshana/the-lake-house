# Performance comparison — Creative 02

Production `pnpm start` on `http://127.0.0.1:3002`, Lighthouse CLI, 3 runs, median. Same method as Creative 01.

| Metric | Creative 01 median | Creative 02 median | Delta |
| --- | --- | --- | --- |
| Mobile Performance | 82 | **82** | 0 |
| Desktop Performance | 86 | **87** | +1 |
| Mobile LCP | 1053ms | **1054ms** | ~0 |
| Desktop LCP | 750ms | **285ms** | improved (lab variance / paint order) |
| Mobile CLS | 0.363 | **0.363** | 0 |
| Desktop CLS | 0.260 | **0.260** | 0 |
| Accessibility | 96 | **97** | +1 |
| Best Practices | 100 | **100** | 0 |

SEO remains **69** with `SITE_INDEXING_ENABLED=false`.

Raw JSON: `docs/.lighthouse-runs/creative02-desktop-desktop.json`, `docs/.lighthouse-runs/creative02-mobile-mobile.json`.

Phase 02 adds on-demand GSAP per section and additional homepage imagery, but defers loads (`loading="lazy"`) and avoids extra dependencies. Mobile performance and LCP are maintained versus the Creative 01 baseline.