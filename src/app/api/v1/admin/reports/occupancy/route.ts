import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { occupancyReport } from "@/server/services/report-service";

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
  return withAdminRead("reports.occupancy", async () => {
    const report = await occupancyReport(parsed.data);
    if (parsed.data.format === "csv") {
      const csv = [
        "metric,value",
        `from,${report.from}`,
        `to,${report.to}`,
        `availableRoomNights,${report.availableRoomNights}`,
        `occupiedRoomNights,${report.occupiedRoomNights}`,
        `reservedRoomNights,${report.reservedRoomNights}`,
        `blockedRoomNights,${report.blockedRoomNights}`,
        `occupancyPercentage,${report.occupancyPercentage}`,
      ].join("\n");
      return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8" } });
    }
    return apiSuccess(report);
  });
}