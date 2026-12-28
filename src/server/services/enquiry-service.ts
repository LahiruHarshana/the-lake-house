import "server-only";
import { isDatabaseConfigured } from "@/config/env";
import { DatabaseConfigError, connectToDatabase } from "@/server/db/mongoose";
import { EnquiryModel } from "@/server/models";
import { nightsBetween } from "@/lib/stay-dates";
import { createEnquiryReference } from "@/lib/enquiry-reference";
import type { EnquiryInput } from "@/features/enquiries/schema";
import { queueEnquiryNotifications } from "@/server/services/email-service";

export async function createEnquiry(input: EnquiryInput) {
  if (!isDatabaseConfigured()) throw new DatabaseConfigError();
  if (input.checkIn && input.checkOut) {
    if (nightsBetween(input.checkIn, input.checkOut) <= 0) {
      throw new Error("Check-out must be after check-in.");
    }
  }
  await connectToDatabase();
  const reference = createEnquiryReference();
  const enquiry = await EnquiryModel.create({
    reference,
    type: input.type,
    name: input.name,
    email: input.email,
    phone: input.phone ?? "",
    checkIn: input.checkIn || null,
    checkOut: input.checkOut || null,
    guests: input.guests ? Number(input.guests) : null,
    message: input.message,
    consent: true,
    source: "website",
    status: "NEW",
  });
  const payload = {
    id: String(enquiry._id),
    reference,
    type: input.type,
    name: input.name,
    email: input.email,
    phone: input.phone ?? "",
    message: input.message,
    checkIn: input.checkIn || null,
    checkOut: input.checkOut || null,
    guests: input.guests ? Number(input.guests) : null,
    roomPreference: "",
  };
  try {
    await queueEnquiryNotifications(payload);
  } catch {
    // Enquiry persistence must succeed even when SMTP is unavailable.
  }
  return { id: payload.id, reference };
}
