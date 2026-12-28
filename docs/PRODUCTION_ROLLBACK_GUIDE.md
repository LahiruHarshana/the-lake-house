# Production rollback guide

## Application rollback

1. Note failing deployment git revision.
2. Redeploy the **previous known-good** build artifact or git tag.
3. Confirm `GET /api/health` and admin login.
4. If env vars changed, revert secrets in the host dashboard.

## Database rollback

Prefer **restore to a new database** from Atlas snapshot rather than in-place overwrite. Update `MONGODB_URI` only after validation on staging.

## Media

Cloudinary assets are outside git. Rollback of deleted media requires Cloudinary backup/versioning or re-upload from owner archives.

## Flags

After rollback, confirm `BOOKING_ENGINE_ENABLED` and `SITE_INDEXING_ENABLED` match intended production state (both default `false` until owner enables).

## Communication

If a bad deploy sent incorrect emails, use audit logs and `EmailNotification` records to identify recipients; do not bulk-resend without owner approval.