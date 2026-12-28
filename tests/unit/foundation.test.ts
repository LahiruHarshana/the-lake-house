import { describe, expect, it } from "vitest";
import { envSchema, resetEnvCache } from "@/config/env";
import { enquirySchema } from "@/features/enquiries/schema";
import { createBookingReference, isBookingReference } from "@/lib/booking-reference";
import { addMoney, toMinorUnits } from "@/lib/money";
import { consumeRateLimit, resetRateLimits } from "@/lib/rate-limit";
import { redact, sanitizeDatabaseMessage } from "@/lib/redact";
import { eachStayNight, nightsBetween } from "@/lib/stay-dates";
import { hasPermission } from "@/server/permissions/matrix";

describe("stay dates", () => {
  it("treats check-in as inclusive and check-out as exclusive", () => {
    expect(nightsBetween("2026-12-16", "2026-12-18")).toBe(2);
    expect(eachStayNight("2026-12-16", "2026-12-18")).toEqual(["2026-12-16", "2026-12-17"]);
  });

  it("rejects a same-day departure", () => {
    expect(() => eachStayNight("2026-12-16", "2026-12-16")).toThrow(/after check-in/);
  });
});

describe("money", () => {
  it("stores two-decimal currencies as integer minor units", () => {
    expect(toMinorUnits(550.5, "USD")).toBe(55050);
    expect(addMoney({ amountMinor: 100, currency: "LKR" }, { amountMinor: 50, currency: "LKR" })).toEqual({
      amountMinor: 150,
      currency: "LKR",
    });
  });
});

describe("permissions", () => {
  it("keeps viewers out of writes and gives the super admin every permission used by staff", () => {
    expect(hasPermission("VIEWER", "bookings.confirm")).toBe(false);
    expect(hasPermission("RESERVATION_STAFF", "bookings.confirm")).toBe(true);
    expect(hasPermission("CONTENT_EDITOR", "media.write")).toBe(true);
    expect(hasPermission("CONTENT_EDITOR", "rates.manage")).toBe(false);
    expect(hasPermission("SUPER_ADMIN", "users.write")).toBe(true);
  });
});

describe("safety helpers", () => {
  it("redacts secrets and database credentials", () => {
    expect(redact({ password: "hunter2", note: "ok" })).toEqual({ password: "[redacted]", note: "ok" });
    expect(sanitizeDatabaseMessage("failed mongodb+srv://user:pass@cluster/db")).not.toContain("pass");
  });

  it("limits repeated attempts", () => {
    resetRateLimits();
    expect(consumeRateLimit("k", 2, 1000, 0).allowed).toBe(true);
    expect(consumeRateLimit("k", 2, 1000, 10).allowed).toBe(true);
    expect(consumeRateLimit("k", 2, 1000, 20).allowed).toBe(false);
  });
});

describe("booking references and enquiries", () => {
  it("creates a recognisable reference", () => {
    const reference = createBookingReference(new Date("2026-12-16T08:00:00+05:30"));
    expect(isBookingReference(reference)).toBe(true);
    expect(reference.startsWith("LHK-20261216-")).toBe(true);
  });

  it("rejects a booking request without dates", () => {
    const result = enquirySchema.safeParse({
      type: "BOOKING_REQUEST",
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "We would like the lake view room.",
      phone: "",
      checkIn: "",
      checkOut: "",
      guests: "",
      website: "",
      consent: true,
    });
    expect(result.success).toBe(false);
  });
});

describe("environment schema", () => {
  it("allows the public site to boot without optional integrations", () => {
    resetEnvCache();
    const parsed = envSchema.parse({ NODE_ENV: "test" });
    expect(parsed.MONGODB_URI).toBeUndefined();
    expect(parsed.APP_URL).toBe("http://localhost:3000");
    expect(parsed.SITE_INDEXING_ENABLED).toBe("false");
  });
});
