import { connection } from "next/server";
import { enquirySchema } from "@/features/enquiries/schema";
import { apiError, apiSuccess, assertSameOrigin, clientAddress, OriginError } from "@/lib/api";
import { consumeRateLimit } from "@/lib/rate-limit";
import { DatabaseConfigError } from "@/server/db/mongoose";
import { createEnquiry } from "@/server/services/enquiry-service";

export async function POST(request: Request) {
  await connection();
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof OriginError) return apiError(403, "origin", error.message);
    throw error;
  }
  const ip = clientAddress(request);
  const limit = consumeRateLimit(`enquiry:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) return apiError(429, "rate_limited", "Too many messages. Please call the villa.");
  const body = await request.json().catch(() => null);
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return apiError(400, "invalid_request", "Check the form and try again.", parsed.error.issues.map((issue) => issue.message));
  }
  if (parsed.data.website) return apiError(400, "invalid_request", "The form could not be accepted.");
  try {
    const enquiry = await createEnquiry(parsed.data);
    return apiSuccess(enquiry, 201);
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      return apiError(503, "not_configured", "Online requests are not stored yet. Please call or email the villa.");
    }
    if (error instanceof Error && error.message.includes("Check-out")) {
      return apiError(400, "invalid_dates", error.message);
    }
    return apiError(500, "enquiry_failed", "The message could not be saved.");
  }
}
