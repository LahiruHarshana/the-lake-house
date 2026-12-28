import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { bookingReport, toCsv } from "@/server/services/report-service";

const querySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.string().optional(),
  format: z.enum(["json", "csv"]).default("json"),
});

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid report range.");
  return withAdminRead("reports.bookings", async () => {
    const report = await bookingReport({ from: parsed.data.from, to: parsed.data.to, status: parsed.data.status });
    if (parsed.data.format === "csv") {
      const csv = toCsv(report.bookings.map((row) => ({ reference: row.reference, status: row.status, checkIn: row.checkIn, checkOut: row.checkOut, totalMinor: row.totalMinor })));
      return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8" } });
    }
    return apiSuccess(report);
  });
}