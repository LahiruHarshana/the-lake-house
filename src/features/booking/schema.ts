import { z } from "zod";
import { isValidPhoneNumber, PHONE_VALIDATION_MESSAGE } from "@/lib/phone";

const stayDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD dates.");

export const availabilityQuerySchema = z.object({
  checkIn: stayDate,
  checkOut: stayDate,
  adults: z.coerce.number().int().min(1).max(20),
  children: z.coerce.number().int().min(0).max(20).optional().default(0),
  rooms: z.coerce.number().int().min(1).max(6).default(1),
  roomTypeId: z.string().optional(),
});

export const bookingQuoteSchema = z.object({
  checkIn: stayDate,
  checkOut: stayDate,
  quotationVersion: z.string().uuid().optional(),
  rooms: z
    .array(
      z.object({
        roomTypeId: z.string().min(1),
        quantity: z.number().int().min(1).max(6),
      }),
    )
    .min(1),
});

export const publicBookingRequestSchema = z
  .object({
    checkIn: stayDate,
    checkOut: stayDate,
    adults: z.number().int().min(1).max(20),
    children: z.number().int().min(0).max(20).default(0),
    rooms: z
      .array(
        z.object({
          roomTypeId: z.string().min(1),
          quantity: z.number().int().min(1).max(6),
        }),
      )
      .min(1),
    guestName: z.string().trim().min(2).max(160),
    guestEmail: z.email().max(180),
    guestPhone: z
      .string()
      .trim()
      .min(7, PHONE_VALIDATION_MESSAGE)
      .max(40)
      .refine(isValidPhoneNumber, { message: PHONE_VALIDATION_MESSAGE }),
    guestCountry: z.string().trim().max(80).optional().default(""),
    specialRequests: z.string().trim().max(4000).optional().default(""),
    quotationVersion: z.string().uuid(),
    totalMinor: z.number().int().positive(),
    consent: z.boolean().refine((v) => v, { message: "Consent is required." }),
    website: z.string().max(0),
    idempotencyKey: z.string().trim().min(8).max(120).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.website) {
      ctx.addIssue({ code: "custom", path: ["website"], message: "The form could not be accepted." });
    }
  });

export const confirmBookingSchema = z.object({
  physicalRoomIds: z.array(z.string().min(1)).min(1),
});

export const declineBookingSchema = z.object({
  reason: z.string().trim().min(3).max(2000),
});

export const cancelBookingSchema = z.object({
  reason: z.string().trim().min(3).max(2000),
});