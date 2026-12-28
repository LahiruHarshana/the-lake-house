# Media optimization plan (owner approval)

## Confirmed bottleneck

Property photographs served from **`https://thelakehousekoggala.com`** intermittently add **~1–2s** to mobile LCP on `/rooms` (intro doorway) and `/gallery` grids. In-repo optimizations already applied: `preconnect`, React `preload()`, single `priority`/`fetchPriority="high"` per route, lazy discovery tiles, responsive `sizes`.

## Recommended migration (no code executed without owner sign-off)

1. Copy approved CMS gallery and room list assets to **Cloudinary** folders mirroring current slugs.
2. Update CMS media URLs to `res.cloudinary.com` transforms (`f_auto,q_auto,w_1200` for LCP; `w_800` for tiles).
3. Keep alt/caption from CMS; do not invent room-specific labels.
4. Re-run Lighthouse mobile on `/rooms` and `/gallery` after DNS/cache warm.

## Safe interim front-end actions (done in Phase 05)

- Bootstrap Suspense fallbacks so LCP candidates are not blocked by blank shells.
- Do not bulk-preload gallery grids.