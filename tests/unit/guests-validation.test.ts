import { describe, expect, it } from "vitest";
import { enquirySchema, MAX_ENQUIRY_GUESTS } from "@/features/enquiries/schema";

const baseBookingEnquiry = {
  type: "BOOKING_REQUEST" as const,
  name: "Ada Lovelace",
  email: "ada@example.com",
  phone: "+94 77 619 7728",
  checkIn: "2026-12-20",
  checkOut: "2026-12-24",
  message: "We would like to request the lake view room.",
  website: "",
  consent: true,
};

describe("enquirySchema guest count validation", () => {
  it("rejects empty guests on booking requests", () => {
    const result = enquirySchema.safeParse({ ...baseBookingEnquiry, guests: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          path: ["guests"],
          message: `Enter the number of guests (1 to ${MAX_ENQUIRY_GUESTS}).`,
        }),
      );
    }
  });

  it.each(["0", "100", String(MAX_ENQUIRY_GUESTS + 1)])(
    "rejects out-of-range guest count %s",
    (guests) => {
      const result = enquirySchema.safeParse({ ...baseBookingEnquiry, guests });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["guests"],
            message: `Enter between 1 and ${MAX_ENQUIRY_GUESTS} guests.`,
          }),
        );
      }
    },
  );

  it.each(["-2", "2.5", "two"])("rejects non-whole-number guest count %s", (guests) => {
    const result = enquirySchema.safeParse({ ...baseBookingEnquiry, guests });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          path: ["guests"],
          message: "Enter a whole number of guests.",
        }),
      );
    }
  });

  it.each(["1", "4", String(MAX_ENQUIRY_GUESTS)])("accepts valid guest count %s", (guests) => {
    const result = enquirySchema.safeParse({ ...baseBookingEnquiry, guests });
    expect(result.success).toBe(true);
  });
});
