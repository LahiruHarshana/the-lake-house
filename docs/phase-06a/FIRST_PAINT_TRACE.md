# First-paint trace (Phase 06A.1)

**Build:** `a6dz08leNEsiNGBygVcTD` (pre–home plateau tweak); traces in `docs/phase-06a/traces/`.  
**Tool:** `node scripts/first-paint-trace.mjs <route>` (mobile 393×852, PerformanceObserver).

## Confirmed root cause (current code)

1. **`(public)/loading.tsx` used a `min-h-[50vh]` block** (~426px on mobile). That shell was embedded in the PPR static HTML **instead of** route `rooms/loading.tsx` / `gallery/loading.tsx` geometry, so `main` was short on first paint and the **footer jumped** when streamed content arrived (~1580px on `/rooms`). Lighthouse repeatedly scored **`0.363305`** on the footer node.

2. **Route-specific `main#content` min-height lived in a deferred CSS chunk** (`rooms-route-plateau.css`) or in **inline `<style>` inside `loading.tsx`**. Those tags **unmount** with the loading boundary or apply after the global stylesheet, leaving a window where `main` had **no** plateau under throttled paint (trace: `mainH: 0` → `mainH: 1580` at ~562ms).

3. **Homepage:** below-hero Suspense shell plateau **~7313px** settled to streamed CMS stack **~12674px** (trace `first-paint-_.json`), producing large footer displacement and Lighthouse **CLS = 1** on several runs.

## Evidence snippets

### `/rooms` initial HTML (before fix)

- Contained `min-h-[50vh]` (public loading), not `data-rooms-page` / `Loading accommodation` in the first `main` slice.

### `/rooms` after route-group fix (`data-lhk-route="rooms"` on `<main>`)

```html
<main id="content" data-lhk-route="rooms"><div data-rooms-stable-shell="">…
```

- `globals.css` applies `min-height: 1580px` via `main#content[data-lhk-route="rooms"]` in the **first** stylesheet.
- Trace geometry: footer `0` → `1580` once CSS applies (~562ms); Playwright navigation CLS **0**.

### Homepage geometry timeline (pre–`--lh-home-main-min`)

| Time (ms) | main height | footer Y | Notes |
| ---: | ---: | ---: | --- |
| ~160 | 7313 | 7313 | hero + below-hero skeleton |
| ~963 | 12674 | 12674 | streamed CMS sections — **+5357px jump** |

## Footer position

Footer remains **after** `main` in `(public)/layout.tsx` (normal flow). Stabilization is by **`main` height plateau in `globals.css`**, not footer positioning tricks.