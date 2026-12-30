import { describe, expect, it } from "vitest";
import { enquirySchema } from "@/features/enquiries/schema";
import { isValidPhoneNumber, PHONE_VALIDATION_MESSAGE } from "@/lib/phone";

const baseBookingEnquiry = {
  type: "BOOKING_REQUEST" as const,
  name: "Ada Lovelace",
  email: "ada@example.com",
  checkIn: "2026-12-20",
  checkOut: "2026-12-24",
  guests: "2",
  message: "We would like to request the lake view room.",
  website: "",
  consent: true,
};

describe("isValidPhoneNumber", () => {
  it.each(["+94 77 619 7728", "0776197728", "+1 (555) 123-4567", "+44 20 7946 0958", "011-234-5678"])(
    "accepts valid phone %s",
    (phone) => {
      expect(isValidPhoneNumber(phone)).toBe(true);
    },
  );

  it.each(["", "   ", "abc@#$", "123", "123456", "++94771234567", "94+771234567", "-------", "1234567890123456"])(
    "rejects invalid phone %s",
    (phone) => {
      expect(isValidPhoneNumber(phone)).toBe(false);
    },
  );
});

describe("enquirySchema phone validation", () => {
  it("rejects invalid phone numbers on booking requests with a phone field error", () => {
    for (const invalidPhone of ["abc@#$", "123", ""]) {
      const result = enquirySchema.safeParse({ ...baseBookingEnquiry, phone: invalidPhone });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["phone"],
            message: PHONE_VALIDATION_MESSAGE,
          }),
        );
      }
    }
  });

  it("accepts valid local and international phone numbers on booking requests", () => {
    for (const validPhone of ["077 619 7728", "+94 77 619 7728", "+1 (555) 123-4567"]) {
      const result = enquirySchema.safeParse({ ...baseBookingEnquiry, phone: validPhone });
      expect(result.success).toBe(true);
    }
  });

  it("rejects empty and invalid phone numbers on general enquiries", () => {
    for (const phone of ["", "abcdef", "abc@#$"]) {
      const result = enquirySchema.safeParse({
        ...baseBookingEnquiry,
        type: "GENERAL",
        checkIn: "",
        checkOut: "",
        guests: "",
        phone,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["phone"],
            message: PHONE_VALIDATION_MESSAGE,
          }),
        );
      }
    }
  });
});
