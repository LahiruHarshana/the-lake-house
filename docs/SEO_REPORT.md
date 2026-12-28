# SEO report — Phase 06

## Metadata

`createPublicMetadata` sets title, description, canonical, robots (respects `SITE_INDEXING_ENABLED`), Open Graph with hero poster default.

Routes covered include `/`, `/about`, `/rooms`, `/rooms/[slug]`, `/experiences`, `/dining`, `/gallery`, `/contact`, `/booking`, policy pages.

## Private / excluded

- `/booking/request` — always `robots: noindex` (guest token URLs).
- When indexing off, all public pages noindex via metadata flag.
- `robots.ts` disallows `/admin`, `/api`, `/booking/request` when indexing enabled.

## Sitemap

`src/app/sitemap.ts` (async): static marketing paths + **published** `RoomType` slugs when DB available; falls back to `officialRooms` content slugs. Empty when `SITE_INDEXING_ENABLED=false`.

## Structured data

`LodgingBusiness` JSON-LD on public layout — no fabricated ratings, prices, or review counts. Owner-confirmed address/contact only.

## Breadcrumbs

Room pages use semantic headings; BreadcrumbList can be added when indexing goes live.

## Gate B

Enable `SITE_INDEXING_ENABLED=true` only after domain and copy approval. Submit sitemap per `GOOGLE_SEARCH_CONSOLE_GUIDE.md`.