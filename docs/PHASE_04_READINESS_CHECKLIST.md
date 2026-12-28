# Phase 04 Readiness Checklist

**Updated:** 2026-12-17 (post Phase 03 closure)

## Engineering foundations

| Item | Ready |
|------|-------|
| Room types with draft/publish isolation | Yes |
| Physical inventory CRUD + archive | Yes |
| Room type ↔ inventory linkage | Yes |
| Operational statuses (no manual BOOKED/AVAILABLE) | Yes |
| CMS + public publish/revalidate | Yes |
| Enquiries independent of email delivery | Yes |
| RBAC on admin mutations | Yes |
| Automated regression (public + unit draft lifecycle) | Yes |

## Owner actions before booking engine

1. Run `pnpm integrations:verify` on production network.
2. Run `pnpm content:migrate --dry-run` then `--confirm` on target DB (review policy pages stay draft until approved).
3. Publish verified room types and physical units.
4. Confirm commercial rules (rates, min stay, deposit, cancellation) — do not implement in code until decided.

## Decision

**Phase 04 implementation may begin** after live integration sign-off and business rules are documented. The booking engine must remain a deliberate Phase 04 scope item, not started implicitly during closure work.