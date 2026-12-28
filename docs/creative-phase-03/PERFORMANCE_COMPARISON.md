# Performance — `/rooms` (Creative Phase 03)

Production `pnpm start` on `http://127.0.0.1:3002/rooms`, Lighthouse CLI via `scripts/lighthouse-baseline.mjs`, **3 runs, median**.

| Metric | Desktop `/rooms` | Mobile `/rooms` | Homepage CP02B (ref) |
| --- | --- | --- | --- |
| Performance | **76** | **75** | 82 mobile / 87 desktop |
| Accessibility | **96** | **96** | — |
| Best practices | **100** | **100** | — |
| SEO | **69** | **69** | — |
| LCP (median) | **941 ms** | **3262 ms** | 1054 ms mobile |
| CLS (median) | **0.741** | **0.363** | 0.363 mobile |

Raw JSON: `docs/.lighthouse-runs/creative03-rooms-desktop-desktop.json`, `creative03-rooms-mobile-mobile.json`.

## Notes

- SEO score reflects `SITE_INDEXING_ENABLED=false` (robots/noindex policy), not a regression in room metadata.
- Desktop CLS on `/rooms` is elevated versus homepage — largely from intro/discovery image layout shifts during decode; future work could reserve aspect-ratio slots earlier or reduce above-the-fold image count on first paint.
- No new runtime dependencies; GSAP usage is limited to one `lineReveal` on the listing disclosure line.