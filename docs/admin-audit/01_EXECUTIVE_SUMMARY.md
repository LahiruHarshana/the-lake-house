# Admin Phase 01 — Executive Summary

**Project:** The Lake House Koggala  
**Audit Scope:** Read-only source-code audit of Admin, CMS, Media, Booking, Security, and Public Website Integration  
**Date:** 2026-12-27  
**Runtime Verification Status:** `NOT RUN — REQUIRES USER MANUAL VERIFICATION`

---

## 1. Current Overall Administration Status

The repository contains a single unified Next.js 16 App Router application with a substantial operational PMS and CMS backend (`src/app/admin/**`, `src/app/api/v1/**`, `src/server/**`) alongside the newly redesigned Openbrief-inspired public frontend (`src/app/(public)/**`).

- **Backend & PMS Operations:** Source-verified and well-structured across bookings, physical room inventory (6 rooms), transactional room-night locking, rate plans/seasonal rates/overrides, guests, housekeeping, payments, enquiries, audit logs, staff RBAC (5 roles, 52 permissions), and session authentication.
- **Public CMS Integration:** **Partially connected.** Several creative redesigns introduced hardcoded local copy/media or bypassed existing CMS services (`DiningModel`, `SiteSettingsModel`, `AmenityModel`), and two database models (`BlogPostModel`, `OfferModel`) have no admin UI or public rendering.

---

## 2. Main Findings

1. **Dining CMS Disconnected (`DISCONNECTED` — High):** `DiningModel` (`src/server/models/content.ts`), `dining-admin-service.ts` (`getPublishedDining`, `updateDining`), `/admin/dining`, and `/api/v1/admin/dining/[id]` exist, but `/dining` (`src/app/(public)/(site)/dining/page.tsx`) and `DiningSection` (`src/components/public/home/cinematic-sections/dining/dining-section.tsx`) only read `resolvePublicPage("dining-intro")` / `homeSections.dining` and ignore `getPublishedDining()`.
2. **Site Settings & Official Email Disconnected (`DISCONNECTED` / `HARDCODED` — High):** `SiteSettingsModel` (`settings-service.ts`) stores `contactEmail`, `enquiryEmail`, `phones`, `address`, `mapsUrl`, `socialLinks`, `tagline`, and `propertyDescription` via `/admin/settings`. However, `SiteFooter` (`src/components/public/footer/site-footer.tsx`) hardcodes `OFFICIAL_PROPERTY_EMAIL = "info@thelakehousekoggala.com"` and reads `propertyProfile` (`src/content/property.ts`, which still has `email: "ginajennings10@gmail.com"` on `/contact` and `/privacy-policy` fallback? Note `/contact` and `/privacy-policy` use `OFFICIAL_EMAIL = "info@thelakehousekoggala.com"` while `property.ts` still holds `ginajennings10@gmail.com`).
3. **Unpublishing All Rooms or Experiences Resurrects Static Fallback (`PARTIAL` — High):**
   - `listPublicRooms()` (`src/server/services/content-service.ts:24`) checks `if (total > 0 && records.length > 0)`, so if an administrator unpublishes *all* rooms (`total > 0`, `records.length === 0`), the public site falls back to `officialRooms` (`src/content/property.ts`).
   - `HomePageBelowHero` (`src/components/public/home-page.tsx:31`) and `/experiences` (`src/app/(public)/(site)/experiences/page.tsx:24`) fall back to `onPropertyExperiences` whenever `propertyPublished.length === 0`, even if experiences were intentionally unpublished.
4. **MediaAsset `alt` Field Mismatch (`PARTIAL` — Medium):** `MediaAssetModel` (`src/server/models/content.ts:15`) defines `alt`, whereas `resolvePublishedRoomMedia` (`src/server/services/public-room-media.ts:14,18`) and `listPublishedExperiences` (`src/server/services/experience-admin-service.ts:71,83`) read `altText`, causing room/experience cover images to silently ignore `MediaAsset.alt`.
5. **Blog & Offers Are Model-Only (`MISSING` — Medium):** `BlogPostModel` and `OfferModel` exist in `src/server/models/content.ts`, but have no admin pages, no API routes, and `/blog` and `/offers` render static empty states.
6. **Public Booking Access Token Stored in Plaintext (`PARTIAL` — Medium/Security):** `BookingModel.publicAccessToken` (`src/server/models/hospitality.ts:256`, `src/server/services/booking-service.ts:129,205`) is stored and queried in plaintext rather than hashed at rest (unlike admin `SessionModel` tokens which use `hashSessionToken`).
7. **Homepage, About, Footer, and FAQ Static Overrides (`HARDCODED` — Medium/High):**
   - `CinematicHero` (`hero.config.ts`), homepage section imagery (`media-plan.ts`), `HomeAmenitiesSection` (`src/content/property.ts` instead of `AmenityModel`), `/about` sections 03–08 (`AboutJourney`, `AboutStickyDiscovery`, `AboutPeople`, `AboutPhilosophy`, `AboutLocation`), `/faq` (`questions` array), and footer invitation copy/photo are code-controlled rather than CMS-driven.
8. **Cache Revalidation Gaps (`PARTIAL` — Medium):** `revalidatePublicContent()` (`src/server/services/public-content-service.ts:13-18`) is called on publish for pages/navigation/gallery/experiences/dining, but `updateSiteSettings` (`settings-service.ts`) does not call `revalidatePublicContent()`, and `revalidatePublicContent("dining")` only revalidates `/dining`, not `/` (homepage dining section).

---

## 3. Greatest Business Risks

1. **Administrator edits appear ignored:** Editing `/admin/dining`, `/admin/settings`, or `/admin/amenities` will not update the redesigned public pages.
2. **Unpublish resurrection:** Unpublishing all rooms or all experiences reverts public pages to static fallback data instead of showing empty/unavailable states.
3. **Plaintext guest lookup token:** `publicAccessToken` in `BookingModel` would expose `/booking/request` lookup capability if database backups or read replicas were compromised.

---

## 4. Recommended Next Development Phase

Proceed to **Admin Phase 02 — Critical Integration Fixes**:
1. Connect `/dining` and `HomeDiningSection` to `getPublishedDining()` and fix `revalidatePublicContent()` to revalidate `/`.
2. Connect `SiteFooter`, `/contact`, and `/booking` metadata/contact fields to `SiteSettingsModel` (with `info@thelakehousekoggala.com` as default fallback) and reconcile `src/content/property.ts` email.
3. Fix `listPublicRooms()` and `listPublishedExperiences()` so `total > 0 && published === 0` returns `[]` instead of resurrecting static fallback items.
4. Fix `altText` → `alt` in `public-room-media.ts` and `experience-admin-service.ts`.
5. Hash `BookingModel.publicAccessToken` with backward-compatible lookup migration.
