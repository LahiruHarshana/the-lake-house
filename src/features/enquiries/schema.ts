import { z } from "zod";
import { isValidPhoneNumber, PHONE_VALIDATION_MESSAGE } from "@/lib/phone";

const dateField = z.string().trim();
export const MAX_ENQUIRY_GUESTS = 20;

export const enquirySchema = z
  .object({
    type: z.enum(["GENERAL", "BOOKING_REQUEST"]),
    name: z.string().trim().min(2).max(120),
    email: z.email().max(180),
    phone: z.string().trim().max(40),
    checkIn: dateField,
    checkOut: dateField,
    guests: z.string().trim(),
    message: z.string().trim().min(8).max(4000),
    consent: z.boolean().refine((value) => value, { message: "Consent is required." }),
    website: z.string().max(0),
  })
  .superRefine((value, context) => {
    if (value.website) {
      context.addIssue({ code: "custom", path: ["website"], message: "The form could not be accepted." });
    }
    if (value.checkIn && !/^\d{4}-\d{2}-\d{2}$/.test(value.checkIn)) {
      context.addIssue({ code: "custom", path: ["checkIn"], message: "Use a valid arrival date." });
    }
    if (value.checkOut && !/^\d{4}-\d{2}-\d{2}$/.test(value.checkOut)) {
      context.addIssue({ code: "custom", path: ["checkOut"], message: "Use a valid departure date." });
    }
    if (value.type === "BOOKING_REQUEST" && !value.guests) {
      context.addIssue({
        code: "custom",
        path: ["guests"],
        message: `Enter the number of guests (1 to ${MAX_ENQUIRY_GUESTS}).`,
      });
    } else if (value.guests) {
      if (!/^\d+$/.test(value.guests)) {
        context.addIssue({ code: "custom", path: ["guests"], message: "Enter a whole number of guests." });
      } else {
        const guestCount = Number(value.guests);
        if (guestCount < 1 || guestCount > MAX_ENQUIRY_GUESTS) {
          context.addIssue({
            code: "custom",
            path: ["guests"],
            message: `Enter between 1 and ${MAX_ENQUIRY_GUESTS} guests.`,
          });
        }
      }
    }
    if (value.type === "BOOKING_REQUEST" && (!value.checkIn || !value.checkOut)) {
      context.addIssue({
        code: "custom",
        path: ["checkIn"],
        message: "A booking request needs arrival and departure dates.",
      });
    }
    if (!isValidPhoneNumber(value.phone)) {
      context.addIssue({
        code: "custom",
        path: ["phone"],
        message: PHONE_VALIDATION_MESSAGE,
      });
    }
  });

export type EnquiryInput = z.infer<typeof enquirySchema>;
