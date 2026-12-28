# Full visual QA — Phase 05

Captures: `scripts/capture-creative-phase-05.mjs` → `screenshots/`.

## Covered

- Homepage hero top + welcome (desktop strips).
- Rooms listing, sample room detail, CP04 inner pages (about, experiences, dining, gallery, contact, booking, faq, offers, blog, privacy).
- Gallery lightbox mobile attempt.
- Navigation via full-page captures per route.

## Findings (fixed)

- Gallery mobile test could not open lightbox when “Pool” category absent — tests now category-agnostic.
- Duplicate interactive gallery during Suspense — fallback is non-interactive skeleton.

## Findings (open)

- `/rooms` mobile Lighthouse CLS median still **0.363** (footer stream).
- Browse **WebM** recordings require local `ffmpeg`.