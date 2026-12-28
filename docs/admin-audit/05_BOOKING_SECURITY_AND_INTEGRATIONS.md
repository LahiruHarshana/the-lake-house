# Admin Phase 01 — Booking, Security & Integrations Audit

## 1. Booking Integrity (`VERIFIED IN SOURCE` / `INTENTIONALLY DISABLED`)

- **Public Flag:** `BOOKING_ENGINE_ENABLED=false` (`src/config/env.ts`, `src/config/booking.ts`). `/booking` routes cleanly to `EnquiryForm` (`BOOKING_REQUEST`) while preserving `BookingRequestFlow` for future activation.
- **Business Rules Preserved:** 6 physical rooms, individual room bookings, manual confirmation, pay-at-property, LKR currency, `Asia/Colombo` timezone, `14:00` check-in / `11:00` check-out, minimum 1-night stay.
- **Transactional Inventory (`booking-service.ts`, `room-night-inventory-service.ts`, `with-transaction.ts`):**
  - Pending requests do **not** consume `RoomNightInventory`.
  - Confirming a booking executes `reserveRoomNights()` inside `withMongoTransaction()` to prevent double-booking races; cancellations/declines/no-shows release nights cleanly.
  - Full lifecycle state machine (`assertBookingTransition`), booking revisions (`BookingRevisionModel`), status history (`BookingStatusHistoryModel`), check-in/out, room reassignment, availability blocks, housekeeping board, and payment ledger/reversals are implemented.

---

## 2. Authentication, RBAC & Privacy

- **Admin Auth (`src/server/auth/`, `src/server/services/auth-service.ts`):**
  - Argon2id password verification (`verifyPassword`), HTTP-only session cookies, server-side `SessionModel` storing `hashSessionToken(token)` (never plaintext), lockout after 8 failed logins (`MAX_FAILURES = 8`, `LOCK_MS = 15m`), disabled user checks, audit logging (`writeAudit`).
- **RBAC (`src/server/permissions/matrix.ts`):**
  - 5 roles (`SUPER_ADMIN`, `PROPERTY_MANAGER`, `RESERVATION_STAFF`, `CONTENT_EDITOR`, `VIEWER`) and 52 granular permissions enforced server-side in API route handlers.
- **Public Booking Lookup Privacy (`PARTIAL`):**
  - `/booking/request` (`src/app/(public)/(site)/booking/request/page.tsx`) sets `robots: { index: false, follow: false }` and validates `isBookingReference(reference) && token.length >= 16`.
  - **Finding:** `BookingModel.publicAccessToken` (`src/server/models/hospitality.ts:256`, `src/server/services/booking-service.ts:129,205`) is stored and queried in **plaintext** rather than hashed at rest.
- **Enquiry Pipeline (`enquiry-service.ts`, `email-delivery.ts`):**
  - Public contact/booking requests persist to `EnquiryModel` before queueing `EmailNotificationModel` so SMTP failure does not lose stored enquiries.

---

## 3. System Integration Readiness

| Integration | Status | Evidence | Live Verification |
|---|---|---|---|
| **MongoDB Atlas** | `IMPLEMENTED` / `CONFIGURED` | `src/server/db/mongoose.ts`, `src/config/env.ts` (`MONGODB_URI`) | `NOT TESTED` (Read-only audit; run `/admin/system-health`) |
| **Cloudinary** | `IMPLEMENTED` / `CONFIGURED` | `src/server/services/media-service.ts`, `src/app/api/v1/admin/system-health/verify/cloudinary/route.ts` | `NOT TESTED` (Manual verify in System Health) |
| **SMTP Email** | `IMPLEMENTED` / `CONFIGURED` | `src/server/services/email-service.ts`, `email-delivery.ts`, `/api/v1/admin/system-health/verify/smtp` | `NOT TESTED` (Manual verify in System Health) |
| **SEO / Indexing** | `INTENTIONALLY DISABLED` | `SITE_INDEXING_ENABLED=false`, `src/app/robots.ts`, `src/app/sitemap.ts` | `VERIFIED IN SOURCE` |

---

## 4. Admin UI & Operational UX Assessment (Assessment Only)

- **Strengths:** Comprehensive 32-module coverage, clear `AdminShell` sidebar grouping, consistent `StatusBadge` and panel components.
- **UX Friction:** Content editing is split across `/admin/website/pages`, `/admin/website/navigation`, `/admin/dining`, `/admin/experiences`, `/admin/gallery`, `/admin/amenities`, and `/admin/settings` with inconsistent draft/publish vs. direct-save workflows; `MediaPickerDialog` usage is absent on `Page` sections and footer/hero.
