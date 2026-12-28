# Property operations guide

## Today dashboard

**Route:** `/admin`

Uses Asia/Colombo property date for:

- Arrivals and departures today
- Checked-in count
- Pending booking requests
- Rooms needing cleaning / ready for check-in
- Maintenance and blocked rooms
- Outstanding balances (minor units)
- Failed outbound emails
- Open enquiries
- Recent audit activity (link to full audit log)

## Notifications

**Route:** `/admin/notifications`

Operational feed synced from:

- Pending bookings
- Open enquiries
- Failed email deliveries
- Recent housekeeping status changes

Mark individual items or all as read. Use **Email delivery** for retries.

## Communications

Guest profiles list automated email templates sent (or failed) using existing `EmailNotification` records. Retries remain under **Email delivery** — nothing is resent automatically.

## System health

**Route:** `/admin/system-health`

Separates **configured** versus **connected/verified** for MongoDB, SMTP, Cloudinary, administrator login readiness, and booking release checks. Secrets are never displayed.

## Booking activation

Public booking remains disabled until owner configuration and explicit approval. See `docs/BOOKING_RELEASE_READINESS.md`.