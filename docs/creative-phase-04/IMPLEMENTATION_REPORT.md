# Creative Phase 04 — Implementation Report

**Date:** 25 December 2026  
**Scope:** Remaining public pages (not homepage, not `/rooms`).  
**Server:** `PORT=3002 pnpm start` after `env -u NODE_ENV pnpm build`

## Pages redesigned

| Route | Treatment |
| --- | --- |
| `/about` | Editorial story, highlights, dual splits, team panels, dark CTA |
| `/experiences` | CMS/fallback list + desktop tab discovery, mobile stack, nearby notes |
| `/dining` | Dark atmosphere band, CMS split for supper, enquiry CTA |
| `/gallery` | Editorial 12-column grid, `PropertyImage`, lightbox + keyboard |
| `/contact` | Creative panels, existing `EnquiryForm`, verified contact + map link |
| `/booking` | Enquiry-first layout, aside copy unchanged in meaning |
| `/faq` | Accessible accordion, policy-sourced answers |
| `/offers` | Editorial empty state → `/rooms` |
| `/blog` | Empty state documenting no public articles |
| `/privacy-policy`, `/terms-and-conditions`, `/cancellation-policy` | Creative intro + readable policy body |

**Unchanged:** `/`, `/rooms/*`, hero, booking APIs, admin, Mongo, indexing, engine flags.

## Shared components (`src/components/public/creative-04/`)

- `creative-public.module.css` — tokens aligned with Phases 02–03  
- `creative-intro.tsx` — used via updated `CmsPageIntro`  
- `creative-reveal.tsx`, `creative-split.tsx`  
- `experiences-creative.tsx`, `gallery-creative.tsx`  
- `creative-faq.tsx`, `creative-empty.tsx`, `creative-policy.tsx`

## Transitions

`public-transition.tsx` — opacity-only, 220ms, `key={pathname}`; skips `/` and reduced motion.

## Tests

| Command | Result |
| --- | --- |
| `pnpm lint` | Pass (2 warnings in `capture-visual-audit.mjs` only) |
| `pnpm typecheck` | Pass |
| `pnpm test` | **45/45** |
| `env -u NODE_ENV pnpm build` | Pass |
| Playwright `playwright.creative-qa.config.ts` | **88/88** (after FAQ assertion fix) |

## Photography / CMS

- Published CMS heroes used when available through `CmsPageIntro`.  
- Fallback property photographs from `propertyPhotographs` / `media-plan` — not labelled as room-specific.  
- Offers: no published packages.  
- Journal: `BlogPost` model exists; no public article routes.

## Artifacts

- `docs/creative-phase-04/screenshots/after/*` (12 routes × desktop + mobile)  
- `docs/creative-phase-04/recordings/` — browse recording skipped if `ffmpeg` missing locally  
- `LHK-CREATIVE-04-PREVIEW.zip`, `LHK-CREATIVE-04-RECORDINGS.zip`

## Known follow-ups

- Install `npx playwright install ffmpeg` for local `.webm` recordings.  
- `/rooms` mobile CLS/LCP (Phase 03B) unchanged.  
- Owner: migrate gallery/contact hero assets to Cloudinary when ready (`OWNER_MEDIA_REQUIREMENTS.md`).