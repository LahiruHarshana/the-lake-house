# System architecture

One Next.js 16 application serves the public site, the administration desk, and the HTTP API. There is no second backend.

```mermaid
flowchart LR
  subgraph clients [Clients]
    Public[Public website]
    Admin[Admin desk]
  end
  Public --> App[Next.js App Router]
  Admin --> App
  App --> Proxy[proxy.ts cookie gate]
  App --> Services[Services]
  Services --> Repos[Repositories and Mongoose models]
  Repos --> Mongo[(MongoDB Atlas)]
  Services --> Cloudinary[Cloudinary signed uploads]
```

Server Components call services directly. Route handlers are reserved for browser mutations and for clients that are not rendering a React tree: sign-in, enquiries, health, and the public room JSON.

## Route groups

- `src/app/(public)` is the guest site.
- `src/app/admin/(auth)` is the sign-in screen.
- `src/app/admin/(dashboard)` requires a database session. The layout checks the session again after `proxy.ts` has only looked for a cookie.
- `src/app/api` is versioned under `/api/v1` except the session routes under `/api/auth` and `/api/health`.

## Rendering

`cacheComponents` and `partialPrefetching` are on. Pages that read the clock, the pathname, or the database do that inside `<Suspense>` so the shell can prerender. Missing MongoDB or Cloudinary credentials do not crash the public pages. Those features return a configuration error only when they are invoked.

## Money and dates

Money is an integer number of minor units plus an ISO currency code. LKR, USD, EUR, and GBP use two decimal minor units. Property dates are `YYYY-MM-DD` in `Asia/Colombo`, which has no daylight-saving transition. A stay includes the check-in date and excludes the check-out date.

## What is deliberately not live

Payment capture, email delivery, newsletter subscription, instant booking, and room-night locking are modelled and documented. They are not exposed as working guest actions. A booking request creates an enquiry. It does not insert a `roomNightInventory` row.
