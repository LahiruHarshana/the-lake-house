# Housekeeping guide

## Board

**Route:** `/admin/housekeeping`

Shows every physical room with:

- Room type and unit code
- Operational status
- Housekeeping status (`CLEAN`, `DIRTY`, `INSPECTING`)
- In-house guest (when checked in) or vacancy
- Next arrival when assigned on a confirmed booking
- Blocked/maintenance indicators

Use filters for all, clean, dirty, inspecting, or out-of-service units.

## Updating status

Authorized users with `inventory.write` can mark a room clean, dirty, or inspecting from the board. Updates use the existing `PATCH /api/v1/admin/room-inventory/[id]` API and do **not** alter room-night inventory locks.

## Reservation integration

- **Check-out** still sets assigned rooms to `DIRTY`.
- **Check-in** requires `CLEAN` unless a user with `bookings.check-in.housekeeping-override` supplies an override note.

Housekeeping changes are mirrored into the internal notification centre for operational visibility.