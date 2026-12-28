# Performance report — Phase 07A (latest)

See `PERFORMANCE_BEFORE_AFTER.md` for Phase 07A medians. Phase 06 baseline below retained for history.

# Performance report — Phase 06

## Build

Production build passed 22 December 2026 (`env -u NODE_ENV pnpm build`). Marketing routes use partial prerender; hero remains client-controlled video (protected).

## Lighthouse (22 December 2026)

**Method:** Local `next start` on loopback, Lighthouse CLI 13.x, homepage `/` only (two runs; default mobile profile).

| Category | Score (approx.) |
|----------|-----------------|
| Performance | 52–58 |
| Accessibility | 96 |
| Best Practices | 100 |
| SEO | 69 |

| Metric | Values |
|--------|--------|
| LCP | 4.0–4.2 s |
| CLS | 0.90–1.0 |
| TBT | 10–200 ms |

**Interpretation:** Hero video and large media drive LCP/CLS; changing hero requires owner approval. SEO lab score is affected while `SITE_INDEXING_ENABLED=false` (noindex). INP was not measured (field metric).

## Recommendations (non-hero)

- Continue Cloudinary migration for editorial images (reduce hotlink dependency).
- Re-measure on Vercel/preview with caching and production domain.
- Additional routes (`/rooms`, `/gallery`, `/contact`, `/booking`) not benchmarked in Phase 06.

## Targets (from brief)

Performance 90+, Accessibility 95+, Best Practices 95+, SEO 95+, LCP ≤ 2.5 s, CLS ≤ 0.1 — **not met on homepage lab run**; document hero trade-off before optimisation there.