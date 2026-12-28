# Deployment

> **Phase 06:** Use `PRODUCTION_DEPLOYMENT_GUIDE.md`, `FINAL_RELEASE_CHECKLIST.md`, and `PHASE_06_COMPLETION_REPORT.md` for production cutover.

The app is a single Next.js server build.

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

Set the environment from `.env.example` in the host’s secret store. Use a separate Atlas database for production. Take a snapshot before the first schema connection, because Mongoose will create indexes.

Before the public domain is indexed:

1. Confirm copy and photography with the owner.
2. Upload media to Cloudinary and stop hotlinking the old site.
3. Set `NEXT_PUBLIC_SITE_URL` and `APP_URL` to the canonical https origin.
4. Only then set `SITE_INDEXING_ENABLED=true` and submit the sitemap.

Health check: `GET /api/health`.

Backups are Atlas continuous backups or scheduled snapshots, retained per the owner’s policy. Restore by creating a new database from a snapshot and pointing `MONGODB_URI` at it. Do not restore over production without a fresh snapshot of the current database. Guest enquiries are personal data. `siteSettings.enquiryRetentionDays` is the hook for a later deletion job. It is not enforced yet.

Email, payments, and cron are not part of this deployment. `CRON_SECRET` is reserved.

A process-local login rate limit is not enough for several instances. Put a shared store behind `consumeRateLimit` before treating that limit as global. Account lockout already lives in MongoDB.

No Lighthouse lab was run against a production URL in this phase. Targets remain 90 performance, 95 accessibility, 95 SEO, LCP within 2.5s, CLS within 0.1, and INP within 200ms. Those are targets, not measured field data.
