# Email Delivery and Retry

## Pipeline

1. Enquiry saved to MongoDB (never rolled back on email failure).
2. `queueEnquiryNotifications` creates `EmailNotification` rows (`PENDING`).
3. Nodemailer transport sends via configured SMTP (IONOS defaults in `.env.example`).
4. States: `PENDING` → `SENDING` → `SENT` or `FAILED` with sanitized `failureReason`.

## Administration

- **UI:** `/admin/email/notifications` (permission `email.read` / retry via API).
- **API:** list notifications, `POST .../retry` with atomic claim and attempt limits.

## Retry semantics

- Requires `email.retry` permission.
- Validates eligibility (not `SENT`, within max attempts).
- Concurrent retries mitigated by claiming document before send.
- **Ambiguous timeouts:** transport may accept mail after client timeout — operators should review `SENDING` stuck rows before blind retry.

## Stuck `SENDING`

Use manual retry endpoint or a future cron/workflow worker with `CRON_SECRET`. Do not rely on fire-and-forget inside short serverless handlers without await.

## SMTP configuration

```dotenv
SMTP_HOST=smtp.ionos.co.uk
SMTP_PORT=465
SMTP_USER=info@thelakehousekoggala.com
SMTP_PASSWORD=
EMAIL_FROM="The Lake House Koggala <info@thelakehousekoggala.com>"
```

Test sends only to owner-approved addresses (`email.test` permission).