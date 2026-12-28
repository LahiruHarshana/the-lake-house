# Booking engine design

Phase 04 implements this design. Phase 01 stores the shapes and the date rules, and accepts a request that does not reserve anything.

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> CONFIRMED
  PENDING --> EXPIRED
  PENDING --> CANCELLED
  CONFIRMED --> CHECKED_IN
  CONFIRMED --> CANCELLED
  CONFIRMED --> NO_SHOW
  CHECKED_IN --> CHECKED_OUT
  CHECKED_OUT --> [*]
  CANCELLED --> [*]
  EXPIRED --> [*]
  NO_SHOW --> [*]
```

Payment status moves independently: UNPAID, PARTIALLY_PAID, PAID, PARTIALLY_REFUNDED, REFUNDED, FAILED. Card numbers are never stored. No payment provider is called.

## Modes

`properties.bookingMode` is `REQUEST`, `INSTANT`, or `DISABLED`. The default is `REQUEST`, and `bookingEnabled` is false until the owner turns a mode on. `commercialMode` is `ENTIRE_VILLA`, `INDIVIDUAL_ROOMS`, or `BOTH`.

Sources: ONLINE_REQUEST, ADMIN, PHONE, WHATSAPP, EXTERNAL.

## Conflict rule

For each physical room and each stay night, `roomNightInventory` has a unique index on `{ roomId, night }`. Creating a booking:

1. Reject prices calculated in the browser. Recompute on the server from the rate snapshot.
2. Expand dates with `eachStayNight` in Asia/Colombo.
3. Inside one transaction, insert a HELD or RESERVED row per room-night.
4. An entire-villa booking inserts every active physical room in that same transaction.
5. A duplicate key aborts the transaction.
6. Store the idempotency key so a repeated request returns the original booking.

Availability blocks use the same inclusive start and exclusive end. They are not inventory rows, so a block check runs in the same transaction before the inserts.

The current public form writes an `enquiries` document of type `BOOKING_REQUEST` only. Staff still confirm by phone, email, or a later desk workflow.

## Admin workflows (Phase 04C)

**Manual booking** (`/admin/bookings/new`): stay search → room type + physical rooms → guest → server quote → pending or confirm via `POST /api/v1/admin/bookings`.

**Enquiry conversion**: on a `BOOKING_REQUEST` with dates, `POST /api/v1/admin/enquiries/[id]/convert-booking` after availability/quote in the enquiry detail panel; `convertedBookingId` prevents duplicates.

**Housekeeping turnover**: check-in requires `CLEAN` on assigned rooms unless `bookings.check-in.housekeeping-override` with note; checkout sets assigned rooms to `DIRTY` and appends an internal audit note.

## Inventory locking (transaction boundary)

Confirm, amend (with inventory), cancel, and convert paths call `withMongoTransaction` → `reserveRoomNights` / `releaseRoomNights`. The unique `{ roomId, night }` index on `roomNightInventory` is the concurrency backstop.

## Booking ERD (logical)

- `Booking` 1—* `BookingRoom` (room type line + optional `physicalRoomId`)
- `Booking` *—1 `Guest`; `Booking` 1—* `Payment`; `Booking` 1—* `BookingRevision`
- `Room` *—1 `RoomType`; `roomNightInventory` (* room, night) → `Booking`
- `Enquiry` optional `convertedBookingId` → `Booking`
