# Phase 03 — Remaining Gaps Resolution

| Previously incomplete item | Resolution |
|----------------------------|------------|
| Physical room edit / HK / archive | `PhysicalRoomPanel` edit modal, archive DELETE, filters |
| Room draft vs published | `draft` + `published` on `RoomType`, `publishRoomType()`, public `serializePublishedRoomType` |
| Room amenity search / filter | `MotionAmenityGrid` search + category select |
| Gallery captions / reorder | `galleryItems` schema + media tab controls |
| Amenities reorder / archive / edit | Full `AmenityAdminPanel` |
| CMS all public pages | `CMS_STATIC_PAGES` + migration + existing `CmsPageEditor` |
| Public CMS integration | `resolvePublicPage` + `CmsPageIntro` on each route |
| Unpublish without bootstrap resurrection | `kind: "unpublished"` when DB record exists but not published |
| Empty published room list vs bootstrap | `listPublicRooms` uses DB when any room types exist |
| Admin workflow tests | E2E additions (login skipped without env creds) |
| Draft lifecycle unit tests | `tests/unit/room-type-content.test.ts` (4 cases) |
| Live integrations | Still owner-verified; not blocked on code |