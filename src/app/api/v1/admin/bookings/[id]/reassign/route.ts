import { connection } from "next/server";
import { confirmBookingSchema } from "@/features/booking/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { InventoryConflictError } from "@/server/db/with-transaction";
import { reassignBookingRooms } from "@/server/services/booking-service";
import { z } from "zod";

type Params = { params: Promise<{ id: string }> };

const schema = confirmBookingSchema.extend({ reason: z.string().min(3).max(2000) });

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Room reassignment invalid.");
  return withAdminMutation(request, "bookings.assign-room", async ({ user, ip }) => {
    try {
      const booking = await reassignBookingRooms({
        bookingId: id,
        physicalRoomIds: parsed.data.physicalRoomIds,
        actorId: user.id,
        reason: parsed.data.reason,
      });
      await auditAdminAction({ actorId: user.id, action: "booking.reassign", entityType: "Booking", entityId: id, ip });
      return apiSuccess(booking);
    } catch (error) {
      if (error instanceof InventoryConflictError) return apiError(409, "inventory_conflict", error.message);
      throw error;
    }
  });
}