# Performance before / after — Phase 05

Production build, `http://127.0.0.1:3002`, Lighthouse 3-run medians. SEO **69** is expected with `SITE_INDEXING_ENABLED=false`.

## Mobile highlights (post-fix `creative05b` / `creative05c`)

| Route | Before (Phase 04 / 03B) | After Phase 05 | LCP after |
| --- | --- | --- | --- |
| `/` | CLS ~0.363 | **CLS 0** (samples: 0, 0.363, 0) | ~1059 ms |
| `/gallery` | CLS ~0.363, LCP ~3530 ms | **CLS 0** | ~3418 ms |
| `/rooms` | CLS ~0.363, LCP ~3270 ms | CLS **0.363** (sample **0**) | ~3268 ms (sample **2554 ms**) |
| `/about` | Desktop CLS ~0.26 | Desktop CLS **0.26** (sample 0) | ~654 ms |

Full first-pass Phase 05 batch (skeleton homepage fallback) regressed home CLS to ~0.94–1.34 — **reverted** to bootstrap mirrors (documented in `PPR_LAYOUT_STABILITY_REPORT.md`).

## Desktop (post-fix)

| Route | Perf | CLS | LCP |
| --- | --- | --- | --- |
| `/` | Re-run after bootstrap; first batch **71** / CLS 1.34 invalid | — | — |
| `/about` | **87** | 0.26 | 656 ms |
| `/rooms` | **81** median (05 batch) | 0 | ~656 ms desktop |

Raw JSON: `docs/.lighthouse-runs/creative05*.json`, `creative05b*.json`, `creative05c-rooms-mobile-mobile.json`.

## Targets vs actual

| Target | Status |
| --- | --- |
| Mobile CLS ≤ 0.1 | **Not met** on `/rooms` median; **met** on `/`, `/gallery` medians |
| Mobile LCP ≤ 2.5s | **Met** on `/` and occasional `/rooms` sample; gallery still ~3.4s |
| Desktop perf ≥ 90 | **Met** on some `/about` samples |
| A11y ≥ 95 | **Met** on rooms/gallery/about mobile samples |