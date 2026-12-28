import { connection } from "next/server";
import { cancelBookingSchema } from "@/features/booking/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { cancelBooking } from "@/server/services/booking-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = cancelBookingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Cancellation reason required.");
  return withAdminMutation(request, "bookings.cancel", async ({ user, ip }) => {
    const booking = await cancelBooking({ bookingId: id, reason: parsed.data.reason, actorId: user.id });
    await auditAdminAction({ actorId: user.id, action: "booking.cancel", entityType: "Booking", entityId: id, ip });
    return apiSuccess(booking);
  });
}