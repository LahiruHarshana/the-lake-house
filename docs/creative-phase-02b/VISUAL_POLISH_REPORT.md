# Creative Phase 02B — Visual polish report

**Date:** 2026-12-24  
**Baseline:** Creative Phase 02 implementation on production build (`PORT=3002`)

## Confirmed defects fixed

| Issue | Root cause | Fix |
| --- | --- | --- |
| Story heading clipped (“Insp / by / natu”) | `.storyType { max-width: min(12ch) }` plus `lineMask` on full heading | Widened container (`22rem`), `storyHeading` with balanced wrap; removed mask on whole line |
| Story invisible in some captures | GSAP `lineReveal` resetting opacity after late init | If section already on screen, complete reveal immediately |
| Mobile experiences empty band | Section intro above track; first card image below fold on `scrollIntoView` | Mobile flex `order`: track → header → progress; `data-exp-track`; first card `priority` + `eager` |
| Gallery grey tiles | Lazy load + 650ms capture before decode; mosaic mask scale | Removed mosaic mask reveal; `PropertyImage` with error fallback; eager/priority on first two tiles; capture waits for `img.complete` + opacity |
| Repeated pool hero image | Same indices across invite/stay/gallery | Central `media-plan.ts` with distinct approved assets per section |

## Capture-timing artifacts (not layout bugs)

- **Story desktop 02B shot** sometimes frames the courtyard photograph while the heading sits above the viewport — settled Playwright check confirms full “Inspired by nature.” text and width > 120px.
- **Pre-fix gallery mobile** blanks were predominantly **lazy-load timing**, not broken URLs (post-fix all five mosaic tiles render on 393px after settle wait).

## Owner-media dependent (unchanged)

- **Stay** panels remain **non-room-specific** mood photography until CMS `coverImageId` is published per room type.
- **Gallery** uses five distinct property photographs; no substitute unrelated assets on load failure — typography fallback via `PropertyImage`.

## Verification

| Check | Result |
| --- | --- |
| `pnpm lint` / `typecheck` / `test` / `build` | Pass |
| Playwright creative QA (desktop) | **25/25** |
| Lighthouse vs 02 baseline | No regression (see `PERFORMANCE_COMPARISON.md` in report appendix below) |

### Lighthouse (02B median)

- Mobile: perf **82**, LCP **1054ms**, CLS **0.363**
- Desktop: perf **87**, LCP **~284ms**, CLS **0.260**

## Artifacts

- Before: `screenshots/before/` (from Phase 02 section captures)
- After: `screenshots/after/` across widths 320–1440
- Recordings: `recordings/desktop-scroll.webm`, `mobile-scroll.webm`
- Zips: `LHK-CREATIVE-02B-PREVIEW.zip`, `LHK-CREATIVE-02B-RECORDINGS.zip`