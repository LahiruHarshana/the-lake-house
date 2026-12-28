# Admin Phase 01 — Manual Verification Checklist

**Runtime QA Status:** `NOT RUN — REQUIRES USER MANUAL VERIFICATION`  
**Local Dev Command:** `pnpm dev`

| # | Check | Admin URL | Action (Safe Draft / Non-Destructive) | Expected Result & Public URL |
|---|---|---|---|---|
| 1 | Homepage text publication | `http://localhost:3000/admin/website/pages` | Edit `home` page `welcome` heading in draft, save, then publish | Updated heading appears on `http://localhost:3000/` |
| 2 | About page content publication | `http://localhost:3000/admin/website/pages` | Edit `about` page `hero` or `story`, save & publish | Hero & Story update on `http://localhost:3000/about` (other sub-sections remain static) |
| 3 | Room cover image publication | `http://localhost:3000/admin/rooms` | Assign verified `MediaAsset` cover to a room & publish | Room photo updates on `/rooms` and `/rooms/[slug]` (currently uses `MediaAsset.caption`/fallback alt due to GAP-04) |
| 4 | Gallery image publication | `http://localhost:3000/admin/gallery` | Publish a gallery item into a category | Photo and category appear in `http://localhost:3000/gallery` and lightbox |
| 5 | Experience publication | `http://localhost:3000/admin/experiences` | Publish an on-property experience with cover image | Appears on `http://localhost:3000/experiences` and homepage Experiences |
| 6 | Dining content publication | `http://localhost:3000/admin/dining` | Edit & publish Dining record | **BLOCKED (GAP-01):** Public `/dining` currently reads `Page("dining-intro")`, not `DiningModel` |
| 7 | Footer photo & email config | `http://localhost:3000/admin/settings` | Update `contactEmail` / footer settings | **BLOCKED (GAP-02):** `SiteFooter` currently uses hardcoded `info@thelakehousekoggala.com` & `dsc00898.webp` |
| 8 | Navigation configuration | `http://localhost:3000/admin/website/navigation` | Reorder or toggle visibility of a nav link & save | Header nav on `http://localhost:3000/` reflects the change |
| 9 | Blog publishing | N/A | N/A | **BLOCKED (GAP-09):** No `/admin/blog` UI exists yet |
| 10 | Offer publishing | N/A | N/A | **BLOCKED (GAP-10):** No `/admin/offers` UI exists yet |
| 11 | Enquiry management | `http://localhost:3000/admin/enquiries` | Inspect existing enquiry status & internal notes | Enquiry list, detail, and status filters load cleanly |
| 12 | Booking settings readiness | `http://localhost:3000/admin/settings/booking` | Inspect 6-room, LKR, 14:00/11:00, manual-confirmation rules | Settings match approved property rules; engine stays disabled |
| 13 | System Health | `http://localhost:3000/admin/system-health` | Open System Health & inspect MongoDB/Cloudinary/SMTP status | Reports configuration/connection status without errors |
