# QA results — Creative Phase 03B

**Date:** 25 December 2026  
**Server:** `PORT=3002 pnpm start` (production build)

## Automated

| Suite | Result |
| --- | --- |
| `pnpm lint` | Pass (2 existing script warnings) |
| `pnpm typecheck` | Pass |
| `pnpm test` | **45/45** |
| `env -u NODE_ENV pnpm build` | Pass |
| Playwright `playwright.creative-qa.config.ts` (full) | **58/58** |
| `creative-03-rooms.spec.ts` | Included above — pass |
| `public-phase02` mobile welcome (10 sequential runs) | **10/10** after `data-line-reveal-settled` + helper update |
| Atlas E2E / DB provision | **Not run** |

## Room interactions verified (existing 03B + 03 specs)

- Desktop room tab click (`creative-03-rooms`)
- Keyboard ↑/↓ on discovery (manual + desktop spec focus)
- Mobile horizontal cards + swipe capture script
- Correct `/rooms/[slug]` URLs and related links
- Missing-media placeholder + enquiry CTA with engine off
- Reduced-motion listing capture retained (`rooms-reduced-motion-1440.png`)

## Bugs fixed in 03B

1. **Footer/layout CLS** — streaming + skeleton geometry (see `PERFORMANCE_ROOT_CAUSE.md`).
2. **Intermittent welcome GSAP test** — deterministic `data-line-reveal-settled` + transform/opacity readiness.
3. **Tab selection micro-shift** — gold `border-left` instead of animating padding.
4. **LCP contention** — only intro image gets high priority; discovery images lazy.