# Administration desk

The desk is at `/admin`. Sign-in is `/admin/login`.

Phase 01 pages that work:

- Dashboard. Shows whether database, auth, Cloudinary, email, newsletter, and indexing are configured, and shows collection counts when MongoDB connects. Counts are zero when the database is empty. There are no sample charts.
- Settings. Same configuration flags and the contact details currently shown to guests. It does not reveal secrets and it does not edit them.

Every other module is a disabled navigation item with its phase: rooms and media and website in Phase 03, bookings, availability, guests, and rates in Phase 04, and enquiries, reviews, offers, experiences, dining, journal, reports, staff, and audit logs in Phase 05. Disabled items are not links.

The sidebar collapses into a button below the large breakpoint. The header shows the signed-in name and role, a light/dark switch stored in `localStorage`, and sign-out. Sign-out revokes the session.

A cookie without a live session still fails the layout check and returns to sign-in. That is independent of `proxy.ts`.
