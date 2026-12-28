# Root cause and fix — Phase 06A.2

## Root cause

The public PPR shell painted the **footer as the first in-flow content**.

`(public)/layout.tsx` renders:

```text
header (Suspense)
{children}   ← wrapped by (public)/loading.tsx
footer
```

Phase 06A.1 changed `(public)/loading.tsx` to a `sr-only` “Loading page” paragraph so the parent fallback would have “no block geometry”. Combined with Cache Components streaming:

1. First HTML contains the sr-only fallback and the footer.
2. Route `<main>` is postponed into a hidden slot.
3. Next.js holds the reveal until ~2300 ms.
4. First paint (~2136 ms) shows a full-viewport footer.
5. Reveal inserts `main` (gallery min-height 5200 px) and the footer jumps 5200 px.
6. Chrome/Lighthouse score **CLS = 1**.

The footer is the shifted node. The cause is the **parent loading boundary replacing `{children}`**, not the footer component itself.

This is shared: `/`, `/rooms`, `/about`, and `/gallery` all used the same public shell. `/about` first HTML had the same `Loading page` + footer-before-main pattern.

Removing `(public)/loading.tsx` entirely failed the production build (`/experiences` used uncached data outside Suspense). The parent fallback is required; it must occupy `main` geometry.

## Fix

1. `(public)/loading.tsx` now renders  
   `<main id="content" aria-busy="true">` with the same sr-only status text.
2. `globals.css` sets `.public-creative main#content { min-height: 100dvh; }` so the footer starts at the bottom of the first viewport. Existing route plateaus (`data-lhk-route`) still override with the larger settled min-heights.

No footer hiding, no `force-dynamic`, no Creative Phase 01–05 rewrite, cinematic hero untouched.

## Why this is sufficient for CLS

After the fix, throttled `/gallery` geometry:

| t (ms) | main height | footer Y |
| ---: | ---: | ---: |
| ~1500 (CSS applied) | 852 (`100dvh`) | 852 |
| ~2130 first paint | 852 | 852 |
| ~2300 reveal | 5200 | 5200 |

The footer is no longer in the first viewport, so the later 852 → 5200 move does not produce a layout-shift score. Five throttled Playwright runs: **CLS 0**.

## Files modified

- `src/app/(public)/loading.tsx`
- `src/app/globals.css`
- `scripts/cls-investigation-trace.mjs` (diagnostic only)
