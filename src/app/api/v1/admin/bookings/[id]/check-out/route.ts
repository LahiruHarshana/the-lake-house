import { connection } from "next/server";
import { apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { checkOutBooking } from "@/server/services/booking-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "bookings.check-out", async ({ user, ip }) => {
    const booking = await checkOutBooking(id, user.id);
    await auditAdminAction({ actorId: user.id, action: "booking.check-out", entityType: "Booking", entityId: id, ip });
    return apiSuccess(booking);
  });
}