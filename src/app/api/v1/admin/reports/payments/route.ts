import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { paymentReport, toCsv } from "@/server/services/report-service";

const querySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  format: z.enum(["json", "csv"]).default("json"),
});

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid report range.");
  return withAdminRead("reports.payments", async () => {
    const report = await paymentReport(parsed.data);
    if (parsed.data.format === "csv") {
      const csv = toCsv([{ grossMinor: report.grossMinor, refundsMinor: report.refundsMinor, netMinor: report.netMinor, outstandingMinor: report.outstandingMinor }]);
      return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8" } });
    }
    return apiSuccess(report);
  });
}