import { describe, expect, it } from "vitest";
import { hasPermission } from "@/server/permissions/matrix";

describe("booking rate permissions", () => {
  it("allows property managers to manage rates and confirm bookings", () => {
    expect(hasPermission("PROPERTY_MANAGER", "rates.manage")).toBe(true);
    expect(hasPermission("PROPERTY_MANAGER", "bookings.confirm")).toBe(true);
    expect(hasPermission("PROPERTY_MANAGER", "settings.booking.manage")).toBe(true);
  });

  it("keeps reservation staff out of rate management", () => {
    expect(hasPermission("RESERVATION_STAFF", "rates.manage")).toBe(false);
    expect(hasPermission("RESERVATION_STAFF", "rates.read")).toBe(true);
  });
});