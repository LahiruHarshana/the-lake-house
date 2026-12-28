# Admin Phase 02 — Remaining Gaps & Manual QA

## 1. Deferred / Remaining Gaps (Admin Phase 03+)
| Gap ID | Previous Status | Current Status | Remaining Work |
|---|---|---|---|
| **GAP-08** | `HARDCODED` | `HARDCODED` (Deferred) | Optional CMS controls for `CinematicHero`, `/about` chapters 03–08, `/faq`, and homepage section imagery |
| **GAP-09** | `MISSING` | `MISSING` (Deferred) | Blog / Journal admin CRUD & public `/blog/[slug]` |
| **GAP-10** | `MISSING` | `MISSING` (Deferred) | Offers admin CRUD & public `/offers` rendering |

## 2. Manual Verification Checklist
**Visual & Runtime QA Status:** `NOT RUN — REQUIRES USER MANUAL VERIFICATION` (`pnpm dev`)

1. **Dining publication:** `/admin/dining` → edit & publish → verify `/dining` and `/` Dining section.
2. **Amenity editing:** `/admin/amenities` → add/edit `PROPERTY` or `BOTH` amenity → verify `/` Amenities & `/rooms` Shared Spaces.
3. **Public contact & footer settings:** `/admin/settings` → update `contactEmail`, `tagline`, `footerHeading`, `footerBackgroundMediaId` → save → verify `/contact` and global footer across `/`, `/about`, `/rooms`.
4. **Footer navigation:** `/admin/website/navigation` → set item placement to `FOOTER` / `BOTH` → save → verify footer `Explore` column.
5. **Unpublish safety:** In a test DB, unpublish all rooms or experiences → verify `/rooms` and `/experiences` do not resurrect static lists.
6. **Booking token lookup:** Verify existing legacy test booking reference+token still loads `/booking/request`, and newly created test requests store `publicAccessTokenHash` without `publicAccessToken` plaintext.
