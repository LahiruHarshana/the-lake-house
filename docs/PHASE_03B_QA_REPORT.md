# Phase 03B — QA Report

**Date:** 2026-12-17  
**Environment:** Local workspace (Cursor agent); production build with `.env` present (Atlas unreachable from sandbox during some builds).

## Automated verification

| Command | Result |
|---------|--------|
| `pnpm lint` | Pass |
| `pnpm typecheck` | Pass |
| `pnpm test` | 19 passed (Vitest) |
| `pnpm build` | Pass (Partial Prerender + dynamic admin routes) |
| `pnpm test:e2e` | **12 passed** (after `pnpm exec playwright install chromium`) |

## E2E coverage (existing specs)

- Public homepage sections after cinematic hero
- Gallery filter + lightbox
- Room detail + booking honesty copy
- Smoke: navigation, overflow, admin login surface, booking request disclaimer
- Desktop + mobile projects

## Not covered by automation (manual / owner)

- Authenticated admin CRUD flows (rooms, media delete guard, CMS publish)
- Email retry under concurrent administrators
- Cloudinary signed upload + delete on real account
- SMTP delivery to approved test inbox

## Known environment notes

- Sandbox builds may log `ECONNREFUSED` for MongoDB SRV lookups; public pages fall back to verified local content per publishing rules.
- Playwright: use default Chromium from `pnpm exec playwright install chromium`, or set `PLAYWRIGHT_CHANNEL=chrome` locally if using system Chrome.

## Regression

- Cinematic hero path untouched (`src/components/public/home/cinematic-hero/**`).
- Hero e2e section assertions remain in `public-phase02.spec.ts`.