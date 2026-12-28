import { describe, expect, it } from "vitest";
import { classifyDatabase } from "@/lib/test-database-cleanup";
import {
  REUSABLE_E2E_TEST_DB,
  REUSABLE_INTEGRATION_TEST_DB,
} from "@/lib/test-database-registry";

describe("cleanup dry-run classification", () => {
  const applicationDb = "lake_house_koggala";

  it("never marks application or reusable databases as legacy candidates", () => {
    expect(classifyDatabase(applicationDb, applicationDb)).toBe("application");
    expect(classifyDatabase(REUSABLE_INTEGRATION_TEST_DB, applicationDb)).toBe("reusable_test");
    expect(classifyDatabase(REUSABLE_E2E_TEST_DB, applicationDb)).toBe("reusable_test");
    expect(classifyDatabase("lhk_test_booking_run1", applicationDb)).toBe("legacy_test");
    expect(classifyDatabase("lhk_e2e_run1", applicationDb)).toBe("legacy_test");
    expect(classifyDatabase("customer_backup", applicationDb)).toBe("unknown");
  });
});