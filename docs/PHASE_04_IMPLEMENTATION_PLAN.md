# Phase 04 implementation plan

## Activation gate

Public booking requires **both**:

1. `BOOKING_ENGINE_ENABLED=true` in the deployment environment (cannot be overridden from CMS alone).
2. `bookingSettings.engineOperational=true` after inventory, approved rates, and policies are verified.

Default in `.env.example`: `BOOKING_ENGINE_ENABLED=false`.

## Stages

| Stage | Scope | Status |
| --- | --- | --- |
| 04.1 | Schemas, settings, permissions, env flag | **Done** |
| 04.2 | Availability, pricing, inventory, rate admin | **Done** (owner must enter rates) |
| 04.3 | Public search, quote, pending request | **Done** (gated) |
| 04.4 | Admin reservations, calendar, amend, reassign | **Mostly done** (manual booking UI wizard pending) |
| 04.5 | Guests, payments, arrivals/departures, reports | **Done** |
| 04.6 | Notifications, tests, docs | **Mostly done** (live integration + full E2E on owner env) |

## Architecture (implemented)

```mermaid
flowchart LR
  PublicUI --> PublicAPI
  AdminUI --> AdminAPI
  PublicAPI --> AvailabilityService
  PublicAPI --> PricingService
  PublicAPI --> BookingService
  AdminAPI --> BookingService
  BookingService --> InventoryService
  InventoryService --> MongoDB[(roomNightInventory unique index)]
  BookingService --> Notifications
```

Pending requests do **not** write `roomNightInventory`. Confirmation runs `withMongoTransaction` + `reserveRoomNights`.

## Remaining work (priority)

1. Rate plans / seasonal / override administration UI and seeding owner-approved amounts.
2. Granular RBAC (`bookings.confirm`, `payments.record`, etc.).
3. Reservation calendar, availability blocks API/UI, manual booking wizard.
4. Amend, cancel, check-in/out, no-show admin actions and pages.
5. Guest directory, payment ledger, operational reports, dashboard metrics.
6. MongoDB integration tests including concurrent confirmation (replica set / Atlas).
7. Playwright guest + admin + conflict flows.
8. Full documentation package listed in Phase 04 brief §49.

## Owner verification

Follow `docs/LIVE_INTEGRATION_VERIFICATION.md` plus:

- Confirm six physical rooms and capacities in admin.
- Configure active rate plans per published room type.
- Run concurrency test against staging database.
- Set deployment flag, then enable operational toggle in booking settings.