import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { markNoShow } from "@/server/services/booking-service";

type Params = { params: Promise<{ id: string }> };

const schema = z.object({ note: z.string().min(3).max(2000) });

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "No-show note required.");
  return withAdminMutation(request, "bookings.no-show", async ({ user, ip }) => {
    const booking = await markNoShow(id, user.id, parsed.data.note);
    await auditAdminAction({ actorId: user.id, action: "booking.no-show", entityType: "Booking", entityId: id, ip });
    return apiSuccess(booking);
  });
}