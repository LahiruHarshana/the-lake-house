# Performance root cause — `/rooms` (Creative Phase 03B)

## Investigation method

- Lighthouse `layout-shifts` audit (mobile + desktop)
- `scripts/measure-rooms-layout-shifts.mjs` (PerformanceObserver)
- Playwright document `scrollHeight` timeline during navigation
- Chrome trace review of streamed HTML vs hydrated layout

## Confirmed CLS drivers

### 1. Partial prerender + streaming (primary)

On first paint the document was **~903px** tall, then grew to **~1787px** when `#discover` arrived, then **~2780px** after hydration. The **site footer** (`footer.UZADCG_footer`) accounted for **~0.363 mobile CLS** — the entire pre-03B mobile CLS score — because the footer moved downward when main content expanded.

**Not** image decode without dimensions (intro/discovery already use `aspect-ratio` containers).

### 2. Undersized Suspense fallbacks (Creative 03)

Separate Suspense boundaries with `h-40` intro fallback and a one-line “Loading rooms…” string reserved almost no space, amplifying the footer jump when real intro + discovery streamed in.

### 3. Secondary shifts (smaller)

- Post-hydration growth (~200px) in `#discover` (disclosure line, card copy, font settling).
- Active room tab padding shift (fixed in 03B with constant `border-left` instead of `padding-left`).
- GSAP `lineReveal` briefly hiding off-screen copy (opacity/transform only — not a major CLS source on `/rooms`).

### 4. Ruled out as primary `/rooms` CLS causes

- Hero / homepage (not on `/rooms`).
- Gallery or booking changes (untouched).
- Room photography rules / placeholders (geometry unchanged).

## Mobile LCP (still elevated)

Median **~3.26–3.41s** (Lighthouse mobile, throttled).

Contributors:

- **LCP candidacy** often lands on intro editorial type or doorway photograph after stream completes — not merely below-fold discovery images.
- **`listPublicRooms` + `resolvePublicPage`** must finish before dynamic HTML ships (`connection()` + Suspense resolve); blocks early LCP on slow datastore paths.
- **Remote origin** `thelakehousekoggala.com` WebP (intro `propertyPhotographs[10]`) on simulated 4G — no Cloudinary transform on that asset in-repo.
- Removed competing `priority` / eager loads on discovery images so intro keeps single high-priority fetch (`preload` + `fetchPriority="high"`).

## Fixes applied (03B)

| Fix | Intent |
| --- | --- |
| Single `RoomsPageReady` fetch; structured `RoomsPageFallback` | Match intro + discovery geometry in static shell |
| `min-height` on `.roomsPage`, `.intro`, mobile `.discovery` | Reserve footer position before/after swap |
| Intro `preload()` + tuned `sizes`; discovery images lazy | Improve LCP contention |
| `connection()` on rooms route | Align with other public CMS pages |
| `preconnect` to official media host | Reduce connection latency |
| GSAP `lineReveal` viewport completion + `data-line-reveal-settled` | Stabilize welcome QA (homepage), reduce race after GSAP import |
| Tab `border-left` active state | Remove micro layout shift on selection |

## Remaining limitations

- **Next.js 16 partial prerender** (`cacheComponents`) still streams dynamic room data; mobile CLS **median can remain ~0.363** when a run catches the stream mid-swap (1/3 runs scored **0** after fixes).
- **`force-dynamic`** on `/rooms` is incompatible with `cacheComponents` in this project (build error).
- **Mobile LCP ≤2.5s** likely needs faster room CMS response and/or owner media on Cloudinary with responsive transforms — outside pure front-end geometry.