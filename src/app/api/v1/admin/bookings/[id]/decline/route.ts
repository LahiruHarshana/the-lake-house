import { connection } from "next/server";
import { declineBookingSchema } from "@/features/booking/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { declineBooking } from "@/server/services/booking-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = declineBookingSchema.safeParse(body);
  if (!parsed.success) return apiError(400, "invalid_request", "A decline reason is required.");
  return withAdminMutation(request, "bookings.decline", async ({ user, ip }) => {
    const booking = await declineBooking({ bookingId: id, reason: parsed.data.reason, actorId: user.id });
    await auditAdminAction({
      actorId: user.id,
      action: "booking.decline",
      entityType: "Booking",
      entityId: id,
      ip,
    });
    return apiSuccess(booking);
  });
}