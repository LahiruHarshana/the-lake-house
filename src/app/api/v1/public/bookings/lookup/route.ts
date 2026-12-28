import { connection } from "next/server";
import { apiError, apiSuccess, clientAddress } from "@/lib/api";
import { consumeRateLimit } from "@/lib/rate-limit";
import { isBookingReference } from "@/lib/booking-reference";
import { DatabaseConfigError } from "@/server/db/mongoose";
import { getPublicBookingByToken } from "@/server/services/booking-service";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference")?.trim() ?? "";
  const token = url.searchParams.get("token")?.trim() ?? "";
  const ip = clientAddress(request);
  const limit = consumeRateLimit(`booking-lookup:${ip}`, 20, 10 * 60 * 1000);
  if (!limit.allowed) return apiError(429, "rate_limited", "Too many lookup attempts.");
  if (!isBookingReference(reference) || token.length < 16) {
    return apiError(400, "invalid_request", "A valid reference and access token are required.");
  }
  try {
    const booking = await getPublicBookingByToken(reference, token);
    if (!booking) return apiError(404, "not_found", "Booking request not found.");
    return apiSuccess(booking);
  } catch (error) {
    if (error instanceof DatabaseConfigError) return apiError(503, "not_configured", "Lookup is unavailable.");
    return apiError(500, "lookup_failed", "Booking could not be loaded.");
  }
}