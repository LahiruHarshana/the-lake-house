# Build identity — Phase 06A.2

Investigation date: 2026-12-26.

Port **3002** was inspected first and was **not** assumed to be current. After the confirmed fix, a separate production server was started on **3003**. Port 3002 was left running.

## Port 3002 — build under the reported Lighthouse results

| Field | Value |
| --- | --- |
| Listener | `node` PID **81374**, `*:3002` |
| Command | `next-server (v16.5.2)` |
| Parent | PID **81368**, `pnpm start`, started **Sat Dec 26 10:10:50 2026** |
| Working directory | `/Users/lahiruharshanajayasinghe/Documents/THE-LAKE-HOUSE-KOGGALA` |
| Next.js BUILD_ID | `ts0zN5p0zZ3jcJVfrOjL0` |
| BUILD_ID timestamp | 2026-12-26 10:09:14 +0530 |
| Git revision | `8f3ff7cdf91117f3f7e4d76a5a1e5ed216999d2f` (initial Create Next App commit; application work is uncommitted) |
| Runtime | Production (`upgrade-insecure-requests` and HSTS present) |
| PPR | `x-nextjs-prerender: 1`, `x-nextjs-postponed: 1` |
| Indexing | `robots.txt` is `Disallow: /`; HTML `noindex, nofollow` |
| Booking | `BOOKING_ENGINE_ENABLED` unset; schema default `false` |
| Source vs build | No `src/**/*.{ts,tsx,css}` files newer than `.next/BUILD_ID` at inspection time |
| HTML correspondence | `/gallery` first HTML contained `Loading page`, **no** in-flow `<main>`, footer immediately after the parent fallback. Matches `(public)/loading.tsx` sr-only fallback in the 06A.1 tree. |

### `/gallery` response headers (3002)

```
HTTP/1.1 200 OK
x-nextjs-stale-time: 300
x-nextjs-prerender: 1
x-nextjs-postponed: 1
X-Powered-By: Next.js
Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate
Content-Type: text/html; charset=utf-8
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
```

Saved HTML: `docs/phase-06a/cls-investigation/html/gallery-3002.html`.

## Port 3003 — verified fix build

| Field | Value |
| --- | --- |
| Listener at Lighthouse retest | `next-server (v16.5.2)` PID **1459**, started **Sat Dec 26 21:41:07 2026** |
| BUILD_ID at Lighthouse retest | `CTn-PY1nRpurzM26ZXCAr` (2026-12-26 21:40:07 +0530) |
| Intermediate fix build used for first 5-run Lighthouse | `2GS-rTl7bEDSEYGv1EIRe` |
| Command | `PORT=3003 BOOKING_ENGINE_ENABLED=false SITE_INDEXING_ENABLED=false pnpm start --hostname 127.0.0.1 --port 3003` |
| HTML correspondence | First `/gallery` HTML contains `<main id="content" aria-busy="true">` **before** `<footer>`. |
| Lighthouse retest | 3 mobile `/gallery` runs on `CTn-PY1nRpurzM26ZXCAr`: CLS `0, 0, 0`. Artifact `docs/.lighthouse-runs/phase06a2-gallery-retest-mobile.json`. |

Saved HTML from the CTn build: `docs/phase-06a/cls-investigation/html/gallery-3003.html`.

### After the required `pnpm build`

| Field | Value |
| --- | --- |
| Disk BUILD_ID | `Ci6ZUHkrReuYG9QGEahbo` (2026-12-26 21:49 +0530) |
| 3003 restart | PID **6355**, started **Sat Dec 26 21:50:08 2026**, same command as above |
| Playwright diagnostic on this BUILD_ID | `/gallery` throttled CLS `0, 0.000081, 0`. Footer Y settled at 5200. Artifact `traces/gallery-rebuild-summary.json`. |

## Port 3002 — later state

The original 3002 process (PID 81374, BUILD_ID `ts0zN5p0zZ3jcJVfrOjL0`) was left running during the investigation. At **21:48:26** a separate `pnpm start` listener appeared on 3002 (PID **5503**). This investigation did not start or kill that process. After the 21:49 rebuild, `/gallery` on 3002 also returns the in-flow loading `main`. The pre-fix HTML remains saved at `html/gallery-3002.html`.

## Notes

- Git HEAD does not describe the running application; the repo’s product code is uncommitted on `main`.
- macOS `ps eww` did not expose `NODE_ENV`/`PORT` for the next-server process. Production mode is confirmed from response headers.
- No production deployment was changed.
