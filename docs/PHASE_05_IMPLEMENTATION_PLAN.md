# Phase 05 implementation plan

**Focus:** Daily property administration, staff ops, housekeeping, notifications, reporting UX, and diagnostics — without rebuilding Phases 01–04.

## Delivered modules

1. Staff user management (`/admin/users`, APIs, audit).
2. Account settings (`/admin/account`, password change, session revoke).
3. Housekeeping board (`/admin/housekeeping`).
4. Operations dashboard (today tiles + recent audit activity).
5. Internal notifications (`/admin/notifications`, sync from bookings/enquiries/email/HK).
6. Guest communication history on guest profile.
7. Report filters + occupancy CSV export.
8. Audit log filtering API + UI.
9. Admin navigation regrouping (Phase 05 sections).
10. System health diagnostics (`/admin/system-health`).
11. Unit tests (`tests/unit/phase05-operations.test.ts`).

## Explicitly out of scope

Online payments, OTA/channel manager, GL/accounting, workforce scheduling platform, production booking activation.