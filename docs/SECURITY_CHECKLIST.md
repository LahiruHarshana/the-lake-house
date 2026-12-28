# Security checklist

In place for Phase 01:

- Argon2id password hashes, parameters memoryCost 19456, timeCost 2, parallelism 1.
- HTTP-only session cookie, SameSite Lax, Secure in production.
- Server-side session lookup on every protected render and admin API.
- Role checks in services, not only in navigation.
- Same-origin check on login, logout, enquiries, and media signing.
- Login and enquiry rate limits.
- Account lockout.
- Zod parsing before persistence.
- No raw request objects passed to MongoDB filters.
- Security headers: CSP, `X-Content-Type-Options`, `X-Frame-Options`, Referrer-Policy, Permissions-Policy, and HSTS in production.
- CSP still allows inline and eval scripts because the framework injects bootstrap scripts. A nonce policy is a Phase 06 task.
- Structured logs run values through a redactor for password, secret, token, cookie, and card-like keys.
- Database errors have connection strings stripped.
- Cloudinary secret is not returned by the sign endpoint.
- Admin and API are `noindex` while indexing is disabled. Robots disallow the whole site until indexing is enabled.
- Enquiry honeypot field.
- No card fields exist.

Still open:

- Shared rate-limit store for multi-instance production.
- MFA.
- Password reset mail.
- CSP nonces.
- Enquiry retention job.
- Media deletion route, after the usage check.
- Dependency and penetration review before launch.

`pnpm admin:init` is the only supported way to create the first account. Do not put a real password in the repository.
