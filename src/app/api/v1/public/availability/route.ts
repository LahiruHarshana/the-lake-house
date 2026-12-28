import { connection } from "next/server";
import { availabilityQuerySchema } from "@/features/booking/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { consumeRateLimit } from "@/lib/rate-limit";
import { clientAddress } from "@/lib/api";
import { isPublicBookingEngineActive } from "@/config/booking";
import { DatabaseConfigError } from "@/server/db/mongoose";
import { searchAvailability } from "@/server/services/availability-service";
import { MissingApprovedRateError } from "@/server/services/pricing-service";

export async function GET(request: Request) {
  await connection();
  if (!(await isPublicBookingEngineActive())) {
    return apiError(503, "booking_disabled", "Online reservations are not active. Please send an enquiry.");
  }
  const ip = clientAddress(request);
  const limit = consumeRateLimit(`availability:${ip}`, 30, 10 * 60 * 1000);
  if (!limit.allowed) return apiError(429, "rate_limited", "Too many searches. Please wait a moment.");
  const url = new URL(request.url);
  const parsed = availabilityQuerySchema.safeParse({
    checkIn: url.searchParams.get("checkIn"),
    checkOut: url.searchParams.get("checkOut"),
    adults: url.searchParams.get("adults") ?? "2",
    children: url.searchParams.get("children") ?? "0",
    rooms: url.searchParams.get("rooms") ?? "1",
    roomTypeId: url.searchParams.get("roomTypeId") ?? undefined,
  });
  if (!parsed.success) {
    return apiError(400, "invalid_request", "Check your dates and guest details.", parsed.error.issues.map((i) => i.message));
  }
  try {
    const result = await searchAvailability({
      checkIn: parsed.data.checkIn,
      checkOut: parsed.data.checkOut,
      adults: parsed.data.adults,
      children: parsed.data.children,
      roomCount: parsed.data.rooms,
      roomTypeId: parsed.data.roomTypeId,
    });
    return apiSuccess(result);
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      return apiError(503, "not_configured", "Availability is not available right now.");
    }
    if (error instanceof MissingApprovedRateError) {
      return apiError(503, "rates_unconfigured", error.message);
    }
    if (error instanceof Error) {
      return apiError(400, "invalid_dates", error.message);
    }
    return apiError(500, "search_failed", "Availability could not be checked.");
  }
}