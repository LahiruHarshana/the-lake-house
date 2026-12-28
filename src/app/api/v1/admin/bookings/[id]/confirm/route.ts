import { connection } from "next/server";
import { confirmBookingSchema } from "@/features/booking/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { InventoryConflictError } from "@/server/db/with-transaction";
import { confirmBooking } from "@/server/services/booking-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = confirmBookingSchema.safeParse(body);
  if (!parsed.success) return apiError(400, "invalid_request", "Room assignment is required.");
  return withAdminMutation(request, "bookings.confirm", async ({ user, ip }) => {
    try {
      const booking = await confirmBooking({
        bookingId: id,
        physicalRoomIds: parsed.data.physicalRoomIds,
        actorId: user.id,
      });
      await auditAdminAction({
        actorId: user.id,
        action: "booking.confirm",
        entityType: "Booking",
        entityId: id,
        ip,
      });
      return apiSuccess(booking);
    } catch (error) {
      if (error instanceof InventoryConflictError) {
        return apiError(409, "inventory_conflict", error.message);
      }
      throw error;
    }
  });
}