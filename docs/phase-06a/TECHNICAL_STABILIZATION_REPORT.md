# Phase 06A — Technical stabilization report

**Status:** In progress — regression suite green; mobile CLS and LCP targets not met consistently.

**Production audit host:** `http://127.0.0.1:3002` (`pnpm build` + `pnpm start`)

## Scope completed in this phase

| Area | Change |
| --- | --- |
| `/gallery` | Route `loading.tsx` + `GalleryLoadingShell` (intro + non-interactive grid); async page without nested intro Suspense; layout LCP preload + stable shell |
| `/rooms` | Route `loading.tsx` + bootstrap fallback; async listing page; `RouteMainPlateauStyle` + route CSS + inline shell min-heights |
| `/` below hero | Hero untouched; Suspense fallback replaced with **id-free skeleton** stack (fixes duplicate `#welcome` during stream); `HomeBelowHeroShell` + reviews skeleton parity |
| `/rooms/[slug]` | Single async page (no stacked Suspense/`loading.tsx`) — removes duplicate “Other accommodation” |
| Measurement | `scripts/measure-navigation-cls.mjs`, `scripts/capture-phase-06a-streaming.mjs`, `scripts/lighthouse-phase-06a.mjs` |
| QA | Creative Playwright: **81 passed / 17 skipped / 0 failed**; unit **45/45** |

## Before → after (mobile Lighthouse, 5 runs)

Labels: **before** = `docs/.lighthouse-runs/phase06a-final3-*`; **after** = `docs/.lighthouse-runs/phase06a-{home,rooms,gallery}-mobile-mobile.json` (post loading-shell / plateau work).

| Route | Metric | Before (samples → median) | After (samples → median) |
| --- | --- | --- | --- |
| `/rooms` | CLS | 0.363, 0.363, 0, 0.363, 0.363 → **0.363** | 0.363, 0, 0.363, 0.363, 0.363 → **0.363** |
| `/rooms` | LCP ms | 3190, 3418, 2629, 3338, 3421 → **3338** | 3117, 2333, 3121, 3172, 3066 → **3117** |
| `/rooms` | TBT ms | 3, 4, 3, 2, 5 → **3** | 3, 27, 5, 35, 21 → **21** |
| `/` | CLS | 0.363, 0.363, 0, 0.363, 0 → **0.363** | 0.363, 0, 0.363, 0.363, 0.363 → **0.363** |
| `/` | LCP ms | ~1054 stable | ~1054 stable |
| `/gallery` | CLS | 0.363, 0, 0, 0, 0.363 → **0** | 0.363, 0, 0.363, 0.363, 0.363 → **0.363** |
| `/gallery` | LCP ms | 3040–4062 variable | 3529–4211 → **3946** |

Playwright navigation CLS (`measure-navigation-cls.mjs`, mobile `/rooms`): **0** with footer Y stable at **1580**; streaming capture shows **tablists: 1**, **aria-busy: 0** when settled (no duplicate gallery chrome).

## Remaining blockers

1. **Mobile CLS ≤ 0.1** — Lighthouse still records **0.3633049817739976** on most throttled runs (footer layout shift). Mitigations reduced duplicate DOM and stabilized Playwright traces; race between PPR static shell and streamed segment persists on ~60–80% of Lighthouse samples.
2. **Mobile LCP ≤ 2.5s** on `/rooms` and `/gallery` — LCP element remains hero/list imagery from `thelakehousekoggala.com` via optimizer; median **~3.1–3.9s**.
3. **Mobile performance ≥ 85** on `/rooms`/`/gallery` — medians **76** and **69** with high run-to-run variance.
4. **`headers()` in public layout** — attempted pathname-based plateau; **reverted** (blocked prerender for CMS routes).

## Owner decisions (no code changes applied)

- Approve Cloudinary migration for public LCP assets (see `CLOUDINARY_MIGRATION_APPROVAL_PLAN.md`).
- Whether to accept larger route `main` plateaus in production for stricter CLS, or pursue platform-level static shell expansion.

## Protected systems

Booking engine off, site indexing off, no CMS/Mongo/admin/booking changes, no hero/video asset edits, no deploy/commit in this phase.