# Static shell fix (Phase 06A.1)

## Changes

| Area | Action |
| --- | --- |
| `(public)/loading.tsx` | Replaced 50vh skeleton with **sr-only** text (Cache Components parent fallback only; **no block geometry**) |
| Route groups | `(home)`, `(rooms)`, `(gallery)`, `(site)` each render their own `<main id="content" data-lhk-route="…">` so route markers appear in **first HTML byte** |
| `(public)/layout.tsx` | Header + `{children}` + footer (**no** `main`) |
| `globals.css` | `main#content[data-lhk-route]` plateaus in global bundle (first paint), not deferred route CSS or unmounting inline styles |
| Rooms bootstrap | `data-rooms-page` + `styles.roomsPage` min-height on streamed + loading paths |
| Gallery | `data-gallery-page` on loading shell and page |
| Removed | `RouteMainPlateauStyle`, `*-route-plateau.css`, `main:has(#cinematic-hero) { 12800px }` |
| Booking | `export const instant = false` on `/booking/request` (prerender with parent loading) |

## Why route groups

Nested `rooms/layout.tsx` could not set attributes on the parent `main` from `(public)/layout.tsx`. Moving `main` into **route-group layouts** keeps URLs unchanged (`/rooms` still maps to `(rooms)/rooms/`) while allowing **static** `data-lhk-route` selectors in `globals.css`.

## Compatibility

- Cache Components / PPR **unchanged** (no `force-dynamic`, no `headers()` in public layout).
- No duplicate journey IDs (homepage skeleton fallback unchanged from 06A).
- No extra DB access.