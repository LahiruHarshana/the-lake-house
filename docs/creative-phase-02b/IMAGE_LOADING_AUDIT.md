# Image loading audit — Creative 02B

## Findings

| Symptom | Cause | Resolution |
| --- | --- | --- |
| Grey mosaic cells (mobile gallery) | `loading="lazy"` + short screenshot delay | Eager load first two tiles; capture script waits for `complete` + `naturalWidth` |
| Experiences card shell empty | Image lazy + section scroll position | First experience `priority` + `eager`; mobile track ordered above intro |
| Remote URL failures | Intermittent CDN / optimizer edge cases | `PropertyImage` `onError` → editorial fallback copy (no unrelated swap) |

## Implementation

- `property-image.tsx` — shared `onError` handling
- `media-plan.ts` — explicit section → photograph mapping
- `capture-creative-phase-02b.mjs` — `settleSection()` gate before screenshots

## Not changed

- `next.config.ts` `remotePatterns` (thelakehousekoggala.com already allowed)
- Cloudinary credentials or CMS media records