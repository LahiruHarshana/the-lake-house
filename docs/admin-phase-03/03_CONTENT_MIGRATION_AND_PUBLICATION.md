# Content Migration & Publication

## Idempotent Bootstrap Script
`scripts/migrate-content.ts` is **dry-run by default**:
- Preview without writing: `pnpm exec tsx scripts/migrate-content.ts --dry-run`
- Apply missing draft records: `pnpm exec tsx scripts/migrate-content.ts --confirm`

## Safety Guarantees
- Existing `PageModel` documents are never overwritten.
- Newly seeded `home` draft sections include `hero` (with the 6 chapter items) and all homepage sections.
- Static pages (`about`, `faq`, `privacy-policy`, `terms-and-conditions`, `cancellation-policy`) are created in `DRAFT` status so administrators review and explicitly publish them.
- `BOOKING_ENGINE_ENABLED=false` and `SITE_INDEXING_ENABLED=false` remain unchanged.
