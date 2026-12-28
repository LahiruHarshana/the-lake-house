# Responsive QA report — Phase 02

## Automated

Playwright projects:

- Desktop 1440×900 — navigation, hero regression, gallery filter/lightbox, room detail, booking copy, overflow check.
- Mobile 393×852 — menu + Escape, hero video paused, homepage welcome section (scroll to `#welcome`).

All 12 tests passed on 17 December 2026.

## Manual checks in session

- Cinematic hero scroll and still fallback (Phase 01 / hero docs).
- Mobile 393px emulation: hero typography, menu overlay, mobile WebM source.

## Not exhaustively tested here

320px, 375px, 768px tablet landscape, Safari, Firefox, Edge, iOS Safari, Android Chrome. Layouts use fluid typography (`clamp`), stacked grids below `lg`, and the existing room horizontal rail.

## Hero

Existing hero responsive CSS in `cinematic-hero.module.css` was not modified.