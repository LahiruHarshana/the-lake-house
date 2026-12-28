# Cloudinary migration approval plan (Phase 06A — draft only)

**No uploads, CMS record edits, or production flag changes were performed.**

## Why

Mobile LCP on `/rooms` and `/gallery` is dominated by **remote `thelakehousekoggala.com` assets** through Next image optimization. Until assets are served from a controlled CDN with stable dimensions and priority hints, **LCP ≤ 2.5s** remains unlikely.

## Proposed manifest (representative)

| Source (official site) | Proposed public id | Transformations | Used on |
| --- | --- | --- | --- |
| `/assets/pt-doorview-*.webp` | `lhk/rooms/lcp-doorview` | `f_auto,q_auto,w_1200` | `/rooms` LCP preload |
| Gallery hero / tile sources from `propertyPhotographs` | `lhk/gallery/{slug}` | `f_auto,q_auto,w_1600` | `/gallery` intro + grid |
| Room cover images per slug | `lhk/rooms/{slug}/cover` | `f_auto,q_auto,w_1200` | `/rooms/[slug]` |

Full enum: derive from `src/content/property.ts` + published room records at migration time.

## Preconditions (owner)

1. Written approval to copy branded photography off the official origin.
2. Alt text / captions confirmed per image (accessibility + SEO).
3. Cloudinary folder naming and env vars (`CLOUDINARY_*`) provisioned in Vercel preview first.

## Rollout steps

1. Upload to Cloudinary **draft folder**; verify checksums against local `public/images` references.
2. Switch `PropertyImage` / room display helpers to prefer Cloudinary URL when `NEXT_PUBLIC_MEDIA_MODE=cloudinary` (feature flag — **not enabled** in this phase).
3. Run 5× mobile Lighthouse on `/`, `/rooms`, `/gallery` comparing TTFB, optimizer latency, LCP element.
4. Rollback: set flag to `official-only`; keep origin URLs in CMS/content unchanged.

## Verification

- Playwright creative suite green.
- No change to hero video files or cinematic timeline.
- Admin media picker continues to use existing Mongo metadata until cutover approved.