# Creative 01 — Final QA Refinement Results

**Date:** 2026-12-24  
**Server:** production build (`pnpm build` + `PORT=3002 pnpm start`)  
**Playwright:** `playwright.creative-qa.config.ts` (no Atlas E2E provisioning, no `webServer`)

## Refinements applied (visual / hero only)

| Area | Change |
|------|--------|
| Exit welcome overlay | Faster opacity ramp `(exit - 0.18) / 0.57` so heading is ≥92% opaque by 75–100% exit |
| Header contrast | `headerToneFor()` sets `data-hero-tone="light"` on entrance/interior (≈48–84% film progress) |
| Interior chapter | `room` chapter tone `light`; bottom-left panel + gradient on exit welcome copy |
| Mobile chrome | Indicator / motion toggle / lake padding tuned in `cinematic-hero.module.css` |
| E2E waits | `domcontentloaded` + `#cinematic-hero` + fonts/video readiness (no `networkidle`) |

CMS welcome H2 copy, `Reveal` animation, video assets, and scroll architecture were not changed.

## Verification

| Check | Result |
|-------|--------|
| `pnpm lint` | Pass (2 existing warnings in `scripts/capture-visual-audit.mjs`) |
| `pnpm typecheck` | Pass |
| `pnpm test` (Vitest) | **45/45** passed |
| `env -u NODE_ENV pnpm build` | Pass |
| Playwright `creative-01-qa` (desktop project) | **20/20** passed |
| Playwright `public-phase02` homepage | Pass (via creative QA config on `:3002`) |

### Playwright coverage (`creative-01-qa.spec.ts`)

- Welcome `#welcome h2` — scroll into view, wait for reveal settle, DOM + opacity/visibility
- Hero video paused, no autoplay, reverse seek sample
- Exit overlay opacity at 25 / 50 / 75 / 100%
- `data-hero-tone` dark (lake) vs light (interior)
- Mobile widths 320 / 375 / 393 / 430 at film 0%, 57%, 74% — visible hero chrome overlap guard

## Screenshots

**Before (pre-refinement proxies from Creative 01 capture — full scripted `before` run failed on stale scroll helper):**

- `docs/creative-phase-01/qa-refinement/before/header-lake.png`
- `docs/creative-phase-01/qa-refinement/before/exit-050.png`
- Additional reference: `docs/creative-phase-01/screenshots/exit/desktop-exit-055.png`, `docs/creative-phase-01/screenshots/desktop/hero-057.png`

**After (post-refinement, `node scripts/creative-01-qa-refinement.mjs after`):**

- `docs/creative-phase-01/qa-refinement/after/header-lake.png`
- `docs/creative-phase-01/qa-refinement/after/header-interior.png`
- `docs/creative-phase-01/qa-refinement/after/entrance-057.png`
- `docs/creative-phase-01/qa-refinement/after/interior-074.png`
- `docs/creative-phase-01/qa-refinement/after/exit-025.png` … `exit-100.png`
- `docs/creative-phase-01/qa-refinement/after/mobile-{320,375,393,430}-scene.png`

## How to re-run

```bash
env -u NODE_ENV pnpm build
PORT=3002 pnpm start
PLAYWRIGHT_CHANNEL=chrome CREATIVE_QA_BASE_URL=http://127.0.0.1:3002 \\
  pnpm exec playwright test -c playwright.creative-qa.config.ts --project=desktop
node scripts/creative-01-qa-refinement.mjs after
```