import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { InventoryConflictError } from "@/server/db/with-transaction";
import { amendBooking } from "@/server/services/booking-service";

type Params = { params: Promise<{ id: string }> };

const schema = z.object({
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  adults: z.number().int().min(1).optional(),
  children: z.number().int().min(0).optional(),
  specialRequests: z.string().max(4000).optional(),
  reason: z.string().min(3).max(2000),
});

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid amendment.");
  return withAdminMutation(request, "bookings.amend", async ({ user, ip }) => {
    try {
      const booking = await amendBooking({ bookingId: id, ...parsed.data, actorId: user.id });
      await auditAdminAction({ actorId: user.id, action: "booking.amend", entityType: "Booking", entityId: id, ip });
      return apiSuccess(booking);
    } catch (error) {
      if (error instanceof InventoryConflictError) return apiError(409, "inventory_conflict", error.message);
      throw error;
    }
  });
}