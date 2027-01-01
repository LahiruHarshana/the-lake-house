import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { hasPermission } from "@/server/permissions/matrix";
import { checkInBooking } from "@/server/services/booking-service";

type Params = { params: Promise<{ id: string }> };

const bodySchema = z.object({
  housekeepingOverride: z.boolean().optional(),
  overrideNote: z.string().max(500).optional(),
  earlyArrivalConfirmed: z.boolean().optional(),
});

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid check-in payload.");
  return withAdminMutation(request, "bookings.check-in", async ({ user, ip }) => {
    if (parsed.data.housekeepingOverride) {
      if (!hasPermission(user.role, "bookings.check-in.housekeeping-override")) {
        return apiError(403, "forbidden", "You are not authorized to override housekeeping readiness.");
      }
      if (!parsed.data.overrideNote?.trim()) {
        return apiError(400, "invalid_request", "An override note is required when checking in to a room that is not clean.");
      }
    }
    try {
      const booking = await checkInBooking(id, user.id, parsed.data);
      await auditAdminAction({ actorId: user.id, action: "booking.check-in", entityType: "Booking", entityId: id, ip });
      return apiSuccess(booking);
    } catch (error) {
      if (error instanceof Error) return apiError(400, "check_in_failed", error.message);
      throw error;
    }
  });
}