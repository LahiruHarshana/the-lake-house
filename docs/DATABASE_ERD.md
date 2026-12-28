# Database relationships

```mermaid
erDiagram
  User ||--o{ Session : opens
  User ||--o{ AuditLog : performs
  Property ||--o{ RoomType : offers
  RoomType ||--o{ Room : inventories
  RoomType }o--o{ Amenity : includes
  RoomType }o--o{ MediaAsset : illustrates
  RatePlan ||--o{ SeasonalRate : varies
  Room ||--o{ AvailabilityBlock : blocks
  Room ||--o{ RoomNightInventory : occupies
  Booking ||--o{ RoomNightInventory : holds
  Booking ||--o{ BookingStatusHistory : records
  Booking ||--o{ Payment : settles
  Guest ||--o{ Booking : makes
  Page ||--|{ PageSection : orders
  MediaAsset }o--o{ Page : illustrates
  Review }o--|| User : moderated_by
```

`RoomNightInventory` is the availability source of truth. A room is not stored as AVAILABLE or BOOKED. A night is free when no inventory row and no covering availability block exist, and the physical room is operationally active.

Entire-villa bookings, when implemented, create one inventory row per physical room per night inside a single MongoDB transaction. Atlas replica sets support that transaction. A standalone database does not, which is why the public request flow does not pretend to lock inventory yet.
