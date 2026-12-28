import { connection } from "next/server";
import { publicBookingRequestSchema } from "@/features/booking/schema";
import { apiError, apiSuccess, assertSameOrigin, clientAddress, OriginError } from "@/lib/api";
import { consumeRateLimit } from "@/lib/rate-limit";
import { isPublicBookingEngineActive } from "@/config/booking";
import { DatabaseConfigError } from "@/server/db/mongoose";
import { createPublicBookingRequest } from "@/server/services/booking-service";
import { MissingApprovedRateError } from "@/server/services/pricing-service";

export async function POST(request: Request) {
  await connection();
  if (!(await isPublicBookingEngineActive())) {
    return apiError(503, "booking_disabled", "Online reservations are not active. Please send an enquiry.");
  }
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof OriginError) return apiError(403, "origin", error.message);
    throw error;
  }
  const ip = clientAddress(request);
  const limit = consumeRateLimit(`booking:${ip}`, 8, 30 * 60 * 1000);
  if (!limit.allowed) return apiError(429, "rate_limited", "Too many booking requests.");
  const body = await request.json().catch(() => null);
  const parsed = publicBookingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(400, "invalid_request", "Check the form and try again.", parsed.error.issues.map((i) => i.message));
  }
  try {
    const booking = await createPublicBookingRequest(parsed.data);
    return apiSuccess(booking, 201);
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      return apiError(503, "not_configured", "Booking requests cannot be stored yet.");
    }
    if (error instanceof MissingApprovedRateError) {
      return apiError(503, "rates_unconfigured", error.message);
    }
    if (error instanceof Error && error.message.includes("quoted price")) {
      return apiError(409, "price_changed", error.message);
    }
    if (error instanceof Error) return apiError(400, "invalid_request", error.message);
    return apiError(500, "booking_failed", "The booking request could not be saved.");
  }
}