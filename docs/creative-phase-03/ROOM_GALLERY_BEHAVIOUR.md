# Room gallery behaviour

Component: `RoomGalleryCreative` (`room-gallery-creative.tsx`)

## Input

`verifiedGalleryImages(room)` returns only CMS assets with `verifiedRoomMedia: true` (cover + gallery, de-duplicated by `src`).

## No verified images

Renders `placeholderPanel`:

- Eyebrow “Photography”
- Headline “Room imagery forthcoming”
- Short explanation that admin uploads will populate the gallery

No empty `<img>`, no lightbox trigger.

## With verified images

| Surface | Behaviour |
| --- | --- |
| Desktop | 4:3 primary; thumbnail strip (`data-active` border); click opens fullscreen dialog |
| Mobile | Full-width snap strip; tap opens same dialog |
| Lightbox | Escape closes; ←/→ navigate; image counter `n / total` |
| Loading | First image `priority` / `eager`; additional thumbs/slides `lazy` |

`PropertyImage` handles sizing; lightbox uses `fill={false}` with explicit dimensions for contain layout.

## Alt text

- Verified: CMS `altText` / marketing alt override
- Mood fallback (listing only): explicit “not a photograph of {room name}”

## Future CMS uploads

When `coverImageId` or `galleryItems` are published:

1. Listing panel shows verified cover without fallback plate
2. Detail gallery activates thumbnails + lightbox automatically
3. No deploy required