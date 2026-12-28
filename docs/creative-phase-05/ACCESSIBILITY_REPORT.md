# Accessibility report

Lighthouse accessibility samples (Phase 05 post-fix):

| Route | Mobile a11y |
| --- | --- |
| `/` | 97 |
| `/rooms` | 96 |
| `/gallery` | 97 |
| `/about` | 96 |

Manual checks: FAQ accordion keyboard; gallery dialog labelled; skip link in public layout; focusable gallery filters/tiles; `aria-busy` on Suspense fallbacks.

**Target ≥95:** met on sampled routes. Hero chapter rail is desktop-only by design (mobile uses alternate chrome).