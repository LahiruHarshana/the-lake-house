# Database schema

Database name defaults to `lake_house_koggala`. Use a different name for development, test, staging, and production. The admin script refuses a database name containing `prod` unless `ALLOW_PRODUCTION_ADMIN_INIT=true`.

Connection handling is in `src/server/db/mongoose.ts`. The promise is cached on `globalThis` so development reloads and serverless invocations reuse it. `bufferCommands` is off and server selection times out after 8 seconds.

## Collections

| Collection | Model | Integrity |
| --- | --- | --- |
| users | User | Unique email, Argon2id hash, role, disabled flag, lockout counters, MFA-ready boolean |
| sessions | Session | Unique token hash, TTL on `expiresAt` |
| auditLogs | AuditLog | Actor, action, entity, redacted metadata |
| properties | Property | Unique slug, timezone, currency, commercial mode, booking mode default `REQUEST`, `bookingEnabled` default false |
| roomTypes | RoomType | Unique slug, publication status, optional rate, gallery refs |
| rooms | Room | Unique code, type ref, operational and housekeeping status, `archivedAt` instead of hard delete |
| amenities | Amenity | Unique name and slug |
| ratePlans / seasonalRates | RatePlan, SeasonalRate | Inactive until a rate is approved |
| availabilityBlocks | AvailabilityBlock | Inclusive start, exclusive end, by physical room |
| roomNightInventory | RoomNight | Unique `{ roomId, night }` |
| bookings | Booking | Unique reference, sparse unique idempotency key, optimistic concurrency, status separate from payment status |
| bookingStatusHistory | BookingStatusHistory | Append-only |
| guests | Guest | Contact record, not a login |
| payments | Payment | Amount and status only. No card data |
| mediaAssets | MediaAsset | Unique Cloudinary public id, usage references |
| pages / navigation | Page, Navigation | Ordered sections, no raw HTML execution |
| experiences, dining, offers, blogPosts | matching models | Publication status |
| reviews | Review | Moderation status, default pending |
| enquiries | Enquiry | General or booking request |
| newsletterSubscribers | NewsletterSubscriber | Unique email, consent time, unsubscribe token hash |
| siteSettings | SiteSettings | Single `default` key, retention days, indexing and newsletter flags |

Section types allowed by the registry: HERO, INTRODUCTION, PROPERTY_HIGHLIGHTS, FEATURED_ROOMS, MEDIA_SHOWCASE, ABOUT_PREVIEW, EXPERIENCE_GRID, AMENITIES, REVIEWS, GALLERY, LOCATION, BOOKING_CTA, NEWSLETTER.

## Evolution

Changes are additive. A migration script in `scripts/` should be idempotent and must refuse to run against a production database name unless that is explicit. Historical bookings are not deleted when a room is archived. Indexes that enforce inventory are created by the Mongoose schema, so the first successful connection in an environment creates them.

## Seeds

There is no content seed. The public site falls back to the verified website inventory when no published room types exist. That fallback is code, not a destructive database write.
