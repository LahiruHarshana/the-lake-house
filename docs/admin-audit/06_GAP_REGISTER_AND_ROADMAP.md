# Admin Phase 01 — Gap Register & Roadmap

## 1. Gap Register

| ID | Module / Feature | Severity | Status | Evidence | Recommended Resolution | Effort |
|---|---|---|---|---|---|---|
| **GAP-01** | Dining CMS → Public `/dining` & `/` | `HIGH` | `DISCONNECTED` | `dining-admin-service.ts` (`getPublishedDining`) unused in `dining/page.tsx` and `dining-section.tsx` | Read `getPublishedDining()` in `/dining` and `HomePageBelowHero` | Small |
| **GAP-02** | `SiteSettings` → Footer, `/contact`, `/booking` | `HIGH` | `DISCONNECTED` | `settings-service.ts` unused in `site-footer.tsx` (`OFFICIAL_PROPERTY_EMAIL`), `contact/page.tsx`, `property.ts` (`ginajennings10@gmail.com`) | Read `SiteSettingsModel` in `PublicFooter` & `/contact`, fallback to `info@thelakehousekoggala.com`, update `property.ts` | Small |
| **GAP-03** | Room & Experience unpublish resurrection | `HIGH` | `PARTIAL` | `content-service.ts:24` (`total > 0 && records.length > 0`); `home-page.tsx:31` & `experiences/page.tsx:24` | Return `[]` when DB is configured and `total > 0 && published === 0` | Small |
| **GAP-04** | `MediaAsset.alt` vs `altText` mismatch | `MEDIUM` | `PARTIAL` | `public-room-media.ts:14,18`; `experience-admin-service.ts:71,83` vs `content.ts:15` (`alt`) | Read `row.alt` instead of `row.altText` | Small |
| **GAP-05** | `BookingModel.publicAccessToken` plaintext | `MEDIUM` | `PARTIAL` | `hospitality.ts:256`; `booking-service.ts:129,205` | Store SHA-256 hash in `publicAccessTokenHash` with backward-compatible lookup fallback | Medium |
| **GAP-06** | `AmenityModel` → `AmenitiesSection` & `/rooms` | `MEDIUM` | `DISCONNECTED` | `amenities-section.tsx:2` & `rooms/page.tsx` read static `amenities` from `property.ts` | Query published/active `AmenityModel` records with fallback | Small |
| **GAP-07** | Cache revalidation scope | `MEDIUM` | `PARTIAL` | `settings-service.ts` omits `revalidatePublicContent()`; `dining`/`experiences` skip `/` | Call `revalidatePublicContent()` in `updateSiteSettings` and revalidate `/` when shared sections publish | Small |
| **GAP-08** | Homepage / About / FAQ hardcoded sections | `MEDIUM` | `HARDCODED` | `hero.config.ts`, `media-plan.ts`, `about/*.tsx`, `faq/page.tsx` | Optionally map `About`, `FAQ`, and `Home` section media to `PageSection` schemas in Phase 03 | Medium |
| **GAP-09** | Blog / Journal CMS & public rendering | `LOW` | `MISSING` | `BlogPostModel` in `content.ts:199`; no `/admin/blog` or `/blog/[slug]` | Implement Blog CRUD + `/blog` list/detail if editorial publishing is desired | Large |
| **GAP-10** | Offers CMS & public rendering | `LOW` | `MISSING` | `OfferModel` in `content.ts:141`; no `/admin/offers` | Implement Offers CRUD + `/offers` rendering if seasonal packages are desired | Medium |
| **GAP-11** | `Navigation.placement` (`FOOTER` vs `HEADER`) | `LOW` | `PARTIAL` | `navigation-admin-service.ts` stores `placement`, `PublicFooter` reads `getPublicHeaderNavigation()` | Add `getPublicFooterNavigation()` filtering `placement` in `["FOOTER", "BOTH"]` | Small |

---

## 2. Recommended Implementation Roadmap

- **ADMIN PHASE 02 — Critical Integration & Security Fixes (Small/Medium, Immediate):**
  - Scope: `GAP-01`, `GAP-02`, `GAP-03`, `GAP-04`, `GAP-05`, `GAP-06`, `GAP-07`, `GAP-11`.
  - Objective: Reconnect `DiningModel`, `SiteSettingsModel`, `AmenityModel`, and footer navigation; fix `MediaAsset.alt`; prevent unpublish fallback resurrection; hash `publicAccessToken`.
- **ADMIN PHASE 03 — Missing CMS Controls (Medium/Large):**
  - Scope: `GAP-08`, `GAP-09`, `GAP-10`.
  - Objective: Expose `/about` chapters, `/faq` items, footer invitation copy/photo, and Blog/Offers CRUD if required by the property owner.
- **ADMIN PHASE 04 — Premium Admin UI/UX Redesign (Large):**
  - Objective: Unify admin design system, streamline CMS editing workflows, and improve mobile/tablet responsiveness.
- **ADMIN PHASE 05 — Property Operations & Booking Readiness (Medium):**
  - Objective: Verify 6 physical rooms, LKR rate plans, seasonal rates, and staff workflows before enabling `BOOKING_ENGINE_ENABLED`.
- **ADMIN PHASE 06 — Production Readiness & Handover (Small):**
  - Objective: Live Cloudinary/SMTP/MongoDB verification, final manual acceptance, and client handover guide.
