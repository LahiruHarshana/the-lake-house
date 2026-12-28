# Project master plan

The Lake House Koggala is one Next.js application for the public villa site and the staff desk. Phase 01 is the foundation. Later phases must not invent property facts.

| Phase | Scope | State |
| --- | --- | --- |
| 01 | Audit, design system, public shell and homepage, schemas, auth, admin shell, health and enquiry APIs | This delivery |
| 02 | Full cinematic pages, motion, gallery polish, SEO once content is confirmed | Not started |
| 03 | Room inventory, amenities, Cloudinary library UI, section CMS | Schemas and signed upload exist |
| 04 | Availability, requests that become bookings, manual reservations, rates, conflict indexes | Date rules and schemas exist. Requests are enquiries |
| 05 | Enquiries desk, reviews, offers, experiences, journal, reports, staff, audit UI, settings editor | Not started |
| 06 | Approved payments and email, security review, accessibility, performance, migration, backups, launch | Not started |

Decisions recorded for later phases:

- Custom database sessions instead of Auth.js credentials.
- Integer minor currency units.
- Asia/Colombo date-only stays, check-in inclusive.
- Unique room-night documents as the availability lock.
- Request-to-book until the owner enables another mode.
- Official website copy over third-party listings when they disagree.
- No stock photography presented as the house.
