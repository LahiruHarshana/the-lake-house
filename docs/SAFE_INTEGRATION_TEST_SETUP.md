# Safe integration test setup

Integration tests reuse the project's existing `MONGODB_URI` and **do not** create a new database per run.

## Reusable databases

| Suite | Database | Lease key |
|-------|----------|-----------|
| `pnpm test:integration` | `lhk_test_booking` | `integration` |
| Playwright E2E | `lhk_e2e_testing` | `e2e` |

The application database (`MONGODB_DB_NAME`, typically `lake_house_koggala`) is never used for test writes.

## Safety rules

1. `MONGODB_URI` must already be configured.
2. Only allowlisted database names (`lhk_test_booking`, `lhk_e2e_testing`) are permitted.
3. Per-run legacy names (`lhk_test_booking_<id>`, `lhk_e2e_<id>`) are rejected for new runs.
4. After connect, the actual database name must match the expected reusable name.
5. If the connected name is the application database, the suite aborts before writes.
6. `dropDatabase()` is never used. Fixture cleanup deletes documents only, preserving `_lhk_test_suite_leases`.
7. An exclusive **suite lease** (MongoDB document) prevents concurrent integration and E2E runs from clobbering each other.

## Tooling

```bash
pnpm db:test-audit              # read-only inventory
pnpm db:test-cleanup --dry-run  # manifest of legacy run databases
# Owner-approved cleanup:
pnpm db:test-cleanup --execute --manifest=approved-manifest.json
```

## Notes

- Replica-set transactions are required for booking integration tests.
- Email delivery is mocked in tests (`LHK_E2E_MOCK_EMAIL` with `LHK_E2E_RUN` only outside production).
- Set `BOOKING_INTEGRATION_TESTS_VERIFIED=true` only after a successful live integration run.