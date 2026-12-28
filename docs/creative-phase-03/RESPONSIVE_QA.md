# Responsive QA — Creative Phase 03

**Build:** production `http://127.0.0.1:3002`  
**Capture script:** `node scripts/capture-creative-phase-03.mjs`

## Viewports exercised

320, 375, 393, 430, 768, 1024, 1440 px width — intro + `#discover` section screenshots each.

## Checklist

| Check | 320–430 | 768 | 1024+ |
| --- | --- | --- | --- |
| No horizontal document overflow | Pass (snap track contained) | Pass | Pass |
| Sticky header clearance on intro | Pass | Pass | Pass |
| Room names readable | Pass (Cormorant wraps) | Pass | Pass |
| Discovery interaction | Horizontal cards + swipe capture | Mobile layout | Tabs + room-02 selection capture |
| Enquiry CTA | Visible on detail | Pass | Pass |
| Related rooms | Full-width stack | 2-col | 4-col grid |
| Reduced motion | `rooms-reduced-motion-1440.png` | — | Pass (prefers-reduced-motion emulate) |
| Gallery placeholder | Visible on all five slugs (no verified CMS room photos in current env) | Pass | Pass |

## Recordings

- `recordings/rooms-listing-desktop-scroll.webm`
- `recordings/rooms-listing-mobile-scroll.webm`
- `recordings/room-detail-desktop-scroll.webm` (lake view indoor shower)

## Known limitations

- Lightbox interaction screenshots deferred until at least one room has **two or more** verified gallery images in CMS (current capture shows placeholder state on all five types).