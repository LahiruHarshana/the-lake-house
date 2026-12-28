import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { buildReservationCalendar } from "@/server/services/calendar-service";

const querySchema = z.object({
  view: z.enum(["day", "week", "month"]).default("week"),
  anchorDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  roomTypeId: z.string().optional(),
});

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({
    view: url.searchParams.get("view") ?? "week",
    anchorDate: url.searchParams.get("anchorDate") ?? new Date().toISOString().slice(0, 10),
    roomTypeId: url.searchParams.get("roomTypeId") ?? undefined,
  });
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid calendar query.");
  return withAdminRead("availability.read", async () => apiSuccess(await buildReservationCalendar(parsed.data)));
}