# Phase 07A — completion report

**Date:** 22 December 2026  
**Focus:** Performance, layout stability, responsive safeguards, accessibility/SEO hygiene — without modifying the cinematic hero.

---

## 1. Root causes confirmed

- **CLS:** Header Suspense mismatch, streaming home sections (rooms/reviews), GSAP Reveal init, plus **protected hero scroll track** (see `LAYOUT_SHIFT_ANALYSIS.md`).
- **LCP (mobile):** Hero poster/video (protected) + slow remote editorial images via Next image optimizer.
- **SEO 69:** Primarily intentional pre-release `noindex`; Twitter/OG dimensions added for when indexing is enabled.

---

## 2. Files modified (hero excluded)

| Area | Files |
|------|--------|
| Layout stability | `section-skeletons.tsx`, `(public)/layout.tsx`, `(public)/loading.tsx`, `site-header.tsx`, `globals.css` |
| Home data | `home-page.tsx`, `home-sections.tsx`, `reveal.tsx` |
| Server caching | `navigation-admin-service.ts`, `public-content-service.ts`, `content-service.ts` |
| Metadata/fonts | `public-metadata.ts`, `layout.tsx` |
| Tooling/tests | `scripts/lighthouse-baseline.mjs`, `tests/unit/phase07a-layout.test.ts`, `tests/e2e/phase-07a-screenshots.spec.ts` |

**Protected hero:** `src/components/public/home/cinematic-hero/**` — **zero changes**.

---

## 3. Optimisations implemented

- Fixed-size transparent header placeholder (`h-20`).
- Parallel home CMS + rooms + reviews fetch with `React.cache` deduplication.
- Removed layout-collapsing Suspense fallbacks on homepage.
- Reveal animations only pre-hide off-screen elements.
- Homepage hero over-media class applied immediately on `/`.
- Welcome section image lazy-loaded (keeps LCP on hero poster).
- Font `display: swap` + `adjustFontFallback`.
- Twitter card metadata; `overflow-x: clip` on main.
- `await connection()` on `HomePage` for correct Next.js IO during PPR.

---

## 4. Lighthouse medians (3 runs each)

See `PERFORMANCE_BEFORE_AFTER.md`.

**Headline:** CLS **1.0 → 0.36** mobile, **1.0 → 0.26** desktop; mobile performance **60 → 70**, desktop **75 → 86**.

Targets **90/85 performance**, **CLS ≤ 0.1**, **mobile LCP ≤ 2.5s** — **not fully met** (hero + remote images).

---

## 5. Automated verification

| Command | Result |
|---------|--------|
| `pnpm lint` | Pass (not re-run after final doc commit; run was pass mid-phase) |
| `pnpm typecheck` | Pass |
| `pnpm test` | **42 passed** (+2 layout placeholder tests) |
| `pnpm test:integration` | **Failed** — Atlas `cannot create a new collection -- already using 500 collections of 500` |
| `pnpm test:e2e` | **Failed** — same Atlas collection limit during E2E provision |
| `env -u NODE_ENV pnpm build` | Pass |
| `pnpm integrations:verify` | Pass (admin password probe still unverified) |
| `pnpm db:indexes-review` | Not re-run (environment unchanged from Phase 06) |

---

## 6. Screenshots

`docs/screenshots/phase-07a/` — **empty** (E2E did not start due to Atlas limit). Spec added: `tests/e2e/phase-07a-screenshots.spec.ts`.

---

## 7. Remaining owner actions

1. **Atlas:** Addressed in **Phase 07A.1** (reusable DBs + audit/cleanup tooling). Owner must approve legacy manifest cleanup — see `PHASE_07A_1_COMPLETION_REPORT.md`.
2. **Hero CLS/LCP:** Review `HERO_OPTIMISATION_PROPOSAL.md` if targeting CLS ≤ 0.1.
3. **Photography:** Host editorial images on Cloudinary or bundle approved locals (reduces optimizer timeouts).
4. **Admin password / live integrations** — unchanged from Phase 06.

---

## 8. Release blockers (unchanged)

- `BOOKING_ENGINE_ENABLED=false`
- `SITE_INDEXING_ENABLED=false`
- Administrator password migration
- Full E2E/integration green on Atlas

---

## 9. Related docs

- `PERFORMANCE_BEFORE_AFTER.md`
- `LAYOUT_SHIFT_ANALYSIS.md`
- `HERO_OPTIMISATION_PROPOSAL.md`
- `RESPONSIVE_QA_PHASE_07A.md`