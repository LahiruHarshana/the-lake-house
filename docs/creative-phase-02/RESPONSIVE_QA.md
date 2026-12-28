# Responsive QA — Creative Phase 02

Production build on `http://127.0.0.1:3002`. Section captures in `screenshots/sections/` and strips in `screenshots/scroll-strip/`.

## Widths exercised

| Width | Evidence |
| --- | --- |
| 320–430 | Playwright hero chrome overlap suite (Creative 01 QA, unchanged) |
| 393×852 | Mobile section screenshots + scroll strip |
| 1440×900 | Desktop section screenshots + scroll strip |

## Checks

- **Horizontal overflow:** Experiences track uses `overscroll-behavior-x: contain`; page `overflow-x: clip` on `html` / main.
- **Stay:** Tab list stacks on narrow; mood image full width; disclaimer readable.
- **Gallery mosaic:** 2-column mobile grid; 6-column editorial desktop.
- **Dining / invite:** Single-column stack below 1024px.
- **Footer:** 1-column mobile, 4-column desktop grid.

## Known limitations

- Sticky cinematic hero still dominates CLS in lab runs (unchanged from Phase 01).
- Room panels use typographic/atmospheric placeholders until CMS room covers are published.