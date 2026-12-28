import { connection } from "next/server";
import { quotationPreviewSchema } from "@/features/rates/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { MissingApprovedRateError } from "@/server/services/pricing-service";
import { previewQuotation } from "@/server/services/rate-admin-service";

export async function POST(request: Request) {
  await connection();
  const parsed = quotationPreviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid quotation preview.", parsed.error.issues.map((i) => i.message));
  return withAdminRead("rates.read", async () => {
    try {
      return apiSuccess(await previewQuotation(parsed.data));
    } catch (error) {
      if (error instanceof MissingApprovedRateError) return apiError(503, "rates_unconfigured", error.message);
      if (error instanceof Error) return apiError(400, "invalid_request", error.message);
      return apiError(500, "quote_failed", "Preview failed.");
    }
  });
}