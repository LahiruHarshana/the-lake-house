# Owner room photography checklist

Creative Phase 03 is built to **improve automatically** when verified assets are published. Until then, the site uses disclosed property mood photography — not fake room shots.

## Per room type (five published slugs)

For each room in **Admin → Rooms**:

1. **Cover image** (`coverImageId`)
   - Must depict **that** room (or an unmistakable en-suite / sleeping space belonging to it).
   - Alt text: room name + distinguishing feature (e.g. “Lake view double with indoor shower”).
2. **Gallery items** (`galleryItems[]`)
   - Bed configuration, bathroom, view window/door, architectural detail.
   - Sort order for narrative flow.
3. **Do not** reuse another room’s photographs or generic villa pool/garden images as room-specific media.

## Slugs to complete

| Slug | Room name |
| --- | --- |
| `lake-view-room-indoor-shower` | Lake View Room (Indoor Shower) |
| `lake-view-room-outdoor-shower` | Lake View Room (Outdoor Shower) |
| `courtyard-room-indoor-shower` | Courtyard Room (Indoor Shower) |
| `courtyard-room-outdoor-shower` | Courtyard Room (Outdoor Shower) |
| `twin-room` | Twin Room |

## After upload

- `/rooms` discovery panel drops the numbered mood plate for that room.
- `/rooms/[slug]` gallery enables thumbnails + lightbox.
- No developer deploy required beyond normal CMS publish.

## Optional marketing fields (when approved)

- `maxGuests` / rate labels — until published, UI shows enquiry copy only.

## Reference

See also `docs/creative-phase-02b/OWNER_PHOTOGRAPHY_REQUIREMENTS.md` for site-wide property vs room classification.