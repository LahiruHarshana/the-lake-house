# API architecture

Implemented routes return `{ ok, requestId, data }` or `{ ok: false, requestId, error: { code, message } }`. The request id is also the `x-request-id` header.

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Integration status only. No secrets |
| POST | `/api/auth/login` | Public, same-origin, rate limited | Sets an HTTP-only session cookie |
| POST | `/api/auth/logout` | Same-origin | Revokes the session |
| GET | `/api/auth/session` | Cookie | Current staff user or null |
| GET | `/api/v1/public/rooms` | Public | Published rooms, or the official-website fallback |
| GET | `/api/v1/public/rooms/[slug]` | Public | 404 when unknown |
| POST | `/api/v1/public/enquiries` | Same-origin, rate limited | Stores a request when MongoDB is configured, otherwise 503 |
| GET | `/api/v1/admin/dashboard` | Session + `dashboard.read` | Live counts |
| POST | `/api/v1/admin/media/sign` | Session + `media.write` | Cloudinary signature. 503 if unconfigured |

Mutations require an `Origin` whose host matches the request `Host`. Validation uses Zod. Mongo queries are built from parsed fields, not from a raw request object.

## Not in this phase

Availability search, booking creation, payment, newsletter, page editing, and media deletion stay closed. Media deletion must check `usageReferences` before a Cloudinary destroy call. The check exists on `assertMediaCanBeDeleted` and is not yet routed.

The machine-readable list of the live routes is `docs/openapi.yaml`.
