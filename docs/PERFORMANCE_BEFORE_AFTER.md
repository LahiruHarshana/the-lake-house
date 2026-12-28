# Performance before / after — Phase 07A

**Environment:** Production build, `next start` on loopback, Lighthouse CLI 13.x, homepage `/`, **3 runs**, **median** scores.

## Mobile (default emulation)

| Metric | Before | After | Δ |
|--------|--------|-------|---|
| Performance | 60 | 70 | +10 |
| Accessibility | 96 | 96 | — |
| Best Practices | 100 | 100 | — |
| SEO | 69 | 69 | — |
| LCP | 4367 ms | 3972 ms | −395 ms |
| CLS | 1.0 | 0.36 | −0.64 |
| TBT | 4 ms | 4 ms | — |

## Desktop (`--preset=desktop`)

| Metric | Before | After | Δ |
|--------|--------|-------|---|
| Performance | 75 | 86 | +11 |
| Accessibility | 96 | 96 | — |
| Best Practices | 96 | 96 | — |
| SEO | 69 | 69 | — |
| LCP | 703 ms | 779 ms | +76 ms (within run variance) |
| CLS | 1.0 | 0.26 | −0.74 |
| TBT | 0 ms | 0 ms | — |

## Targets (Phase 07A brief)

| Target | Mobile | Desktop |
|--------|--------|---------|
| Performance ≥ 90 / 85 | **70** — not met | **86** — met (85) |
| CLS ≤ 0.1 | **0.36** — not met | **0.26** — not met |
| LCP ≤ 2.5s | **~4.0s** — not met | **~0.78s** — met |

## Notes

- Remote `thelakehousekoggala.com` image optimizer timeouts occurred during runs; affects LCP/CLS when editorial images fail to load.
- SEO 69 largely reflects intentional `SITE_INDEXING_ENABLED=false` (robots noindex), not defective metadata.
- Reproduce: `env -u NODE_ENV pnpm build && PORT=3xxx pnpm start` then `node scripts/lighthouse-baseline.mjs http://127.0.0.1:3xxx/ label mobile|desktop`.