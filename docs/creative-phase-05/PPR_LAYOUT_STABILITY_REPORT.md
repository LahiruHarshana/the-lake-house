# PPR layout stability — Creative Phase 05

## Method

- Lighthouse 3-run medians (`scripts/lighthouse-baseline.mjs`)
- `scripts/measure-public-layout-shifts.mjs` (PerformanceObserver after settle)
- Geometry-matched Suspense fallbacks on streamed boundaries

## Root cause (confirmed, unchanged from 03B)

Partial prerender shells ship before Mongo-backed public content resolves. When `main` grows, the **site footer** moves — historically **~0.363 mobile CLS** on `/rooms` and similar streaming routes.

Tall skeleton placeholders (Phase 05 first pass) **increased** CLS (~0.87–1.34) by swapping mismatched shells. **Bootstrap mirrors** (default section stacks) reduced swap delta.

## Fixes implemented

| Route / boundary | Change |
| --- | --- |
| `/` | `CinematicHero` static; `HomePageBelowHero` in Suspense with bootstrap `homeSections` stack + `ReviewsSkeleton` |
| CMS intros | `CmsPageIntroSuspense` + `CreativeIntroFallback` on all public CMS hero pages |
| `/gallery` | Intro Suspense + `GalleryGridFallback` (non-interactive grid) for photograph stream |
| `/rooms` | `RoomsPageBootstrapFallback` (`officialRooms` + `RoomsIntro` / `RoomDiscovery`) |
| `/rooms/[slug]` | `RoomDetailFallback` shell |
| Gallery QA | `data-gallery-tile` on lightbox tiles; touch swipe in lightbox |

## Post-fix measurements (production `127.0.0.1:3002`, after bootstrap fallbacks)

| Route | Preset | CLS median | Notes |
| --- | --- | --- | --- |
| `/` | Mobile | **0** (1/3 runs 0.363) | Was ~0.94 with skeleton shell |
| `/gallery` | Mobile | **0** | Was 0.253–0.363 |
| `/about` | Desktop | **0.26** (1/3 runs 0) | Intro stream; improved vs first 05 batch |
| `/rooms` | Mobile | **0.363** (1/3 runs **0**) | Footer shift when stream wins race; bootstrap reduces but does not eliminate |

Buffered CLS after settle (`measure-public-layout-shifts.mjs`): **0** on `/`, `/rooms`, `/gallery`, `/about`.

## Remaining actions

- `/rooms` mobile CLS ≤0.1 needs faster static inclusion of room list in the PPR shell or owner media on Cloudinary (LCP). `force-dynamic` remains incompatible with `cacheComponents`.
- Do not suppress layout-shift metrics or hide the footer.