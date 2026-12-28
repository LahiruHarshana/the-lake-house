import { connection } from "next/server";
import { bookingQuoteSchema } from "@/features/booking/schema";
import { apiError, apiSuccess, assertSameOrigin, clientAddress, OriginError } from "@/lib/api";
import { consumeRateLimit } from "@/lib/rate-limit";
import { isPublicBookingEngineActive } from "@/config/booking";
import { DatabaseConfigError } from "@/server/db/mongoose";
import { getBookingSettings } from "@/server/services/booking-settings-service";
import { buildQuotation, MissingApprovedRateError } from "@/server/services/pricing-service";

export async function POST(request: Request) {
  await connection();
  if (!(await isPublicBookingEngineActive())) {
    return apiError(503, "booking_disabled", "Online reservations are not active.");
  }
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof OriginError) return apiError(403, "origin", error.message);
    throw error;
  }
  const ip = clientAddress(request);
  const limit = consumeRateLimit(`quote:${ip}`, 20, 10 * 60 * 1000);
  if (!limit.allowed) return apiError(429, "rate_limited", "Too many quotation requests.");
  const body = await request.json().catch(() => null);
  const parsed = bookingQuoteSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(400, "invalid_request", "Quotation request is invalid.", parsed.error.issues.map((i) => i.message));
  }
  try {
    const settings = await getBookingSettings();
    const quote = await buildQuotation({
      checkIn: parsed.data.checkIn,
      checkOut: parsed.data.checkOut,
      currency: settings.currency,
      rooms: parsed.data.rooms,
    });
    return apiSuccess(quote);
  } catch (error) {
    if (error instanceof DatabaseConfigError) return apiError(503, "not_configured", "Quotation is unavailable.");
    if (error instanceof MissingApprovedRateError) return apiError(503, "rates_unconfigured", error.message);
    if (error instanceof Error) return apiError(400, "invalid_request", error.message);
    return apiError(500, "quote_failed", "Quotation could not be prepared.");
  }
}