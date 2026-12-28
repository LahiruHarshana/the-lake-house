# Manual QA & Remaining Notes

## Manual QA Checklist
1. Open `/admin/website/pages`, select `home`, update `hero` heading + `emphasis`, save draft, verify `/` is unchanged until **Publish** is clicked, then verify `/` reflects the new headline while scroll-scrubbed video playback still works normally.
2. Unpublish `/faq` or a policy page and confirm the public route renders the unpublished notice rather than static fallback copy; re-publish to restore.
3. Create a Blog post in `/admin/blog/new`, preview at `/admin/blog/[id]/preview`, verify `/blog` does not list it while `DRAFT`, publish it, and verify `/blog` and `/blog/[slug]` render it.
4. Create an Offer in `/admin/offers/new` with an expired `endsOn` date, publish it, and verify `/offers` excludes it; update `endsOn` to today (`Asia/Colombo`) and verify it appears.

## Developer-Controlled Boundaries
- Homepage drone WebM/MP4 video assets, frame timing, `useScrollVideo.ts`, Lenis smooth scroll configuration, and GSAP timelines remain intentionally code-controlled.
- Booking pricing and quotation logic remain untouched (`BOOKING_ENGINE_ENABLED=false`).
