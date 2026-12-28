# Google Search Console readiness

**Intended production origin:** `https://thelakehousekoggala.com/` — confirm against `NEXT_PUBLIC_SITE_URL` before indexing.

## Prerequisites (Gate B)

- `SITE_INDEXING_ENABLED=true`
- Canonical URLs and sitemap reflect production domain
- Owner-approved public content

## Setup

1. Add **Domain** or **URL-prefix** property in Search Console.
2. **DNS TXT** verification at IONOS (owner approves DNS changes).
3. Submit `https://thelakehousekoggala.com/sitemap.xml`
4. Use **URL inspection** on homepage, `/rooms`, key room slugs.
5. **Request indexing** for priority URLs after content freeze.

## Monitoring

- Page indexing report
- Mobile usability
- Core Web Vitals (field data — not lab Lighthouse alone)
- Branded queries for “The Lake House Koggala”

No guarantee of sitelinks; no paid tracking scripts required for basic GSC.