import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BookingSettingsPanel } from "@/components/admin/booking-settings-panel";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

describe("BookingSettingsPanel release readiness card", () => {
  it("renders plain-language concurrency verification message with wrapping classes", () => {
    const html = renderToStaticMarkup(
      createElement(BookingSettingsPanel, {
        initialSettings: { engineOperational: false, minimumStayNights: 1, guestInstructions: "" },
        deploymentFlagEnabled: false,
        readiness: {
          deploymentFlagEnabled: false,
          databaseConfigured: true,
          mongoConnected: true,
          uniqueInventoryIndex: true,
          transactionCapability: "supported",
          integrationTestEnvConfigured: true,
          integrationTestEnvMessage: "",
          mongoConcurrencyTestsVerified: false,
          physicalRoomCount: 3,
          sixRoomsConfigured: false,
          publishedRoomTypes: 3,
          roomsWithCapacity: 3,
          activeRatePlans: 2,
          approvedRatesConfigured: true,
          smtpConfigured: true,
          commercialPoliciesApproved: false,
          ownerActivationApproved: false,
          canEnableOperationalToggle: false,
        },
      }),
    );

    expect(html).toContain("Pending verification after live run");
    expect(html).not.toContain("BOOKING_INTEGRATION_TESTS_VERIFIED");
    expect(html).toContain("break-words");
  });
});
