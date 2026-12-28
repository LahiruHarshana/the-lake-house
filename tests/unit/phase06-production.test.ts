import { describe, expect, it, afterEach, vi } from "vitest";
import { canSeeAdminNavItem } from "@/lib/admin-nav-access";
import { isE2eEmailMockEnabled } from "@/lib/test-runtime";

describe("phase06 production guards", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("blocks E2E email mock without LHK_E2E_RUN", () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("LHK_E2E_MOCK_EMAIL", "true");
    expect(isE2eEmailMockEnabled()).toBe(false);
    vi.stubEnv("LHK_E2E_RUN", "true");
    expect(isE2eEmailMockEnabled()).toBe(true);
  });

  it("never enables E2E email mock in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("LHK_E2E_MOCK_EMAIL", "true");
    vi.stubEnv("LHK_E2E_RUN", "true");
    expect(isE2eEmailMockEnabled()).toBe(false);
  });

  it("hides staff users nav from reservation staff", () => {
    const item = { href: "/admin/users", label: "Staff users", phase: "Phase 05", enabled: true, permission: "users.read" as const };
    expect(canSeeAdminNavItem("RESERVATION_STAFF", item)).toBe(false);
    expect(canSeeAdminNavItem("SUPER_ADMIN", item)).toBe(true);
  });
});