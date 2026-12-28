import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { convertEnquiryToBooking } from "@/server/services/booking-service";

type Params = { params: Promise<{ id: string }> };

const schema = z.object({
  roomTypeId: z.string().min(1),
  roomQuantity: z.number().int().min(1).max(6).default(1),
  confirm: z.boolean().default(false),
  physicalRoomIds: z.array(z.string()).optional(),
});

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid conversion request.");
  return withAdminMutation(request, "bookings.create", async ({ user, ip }) => {
    try {
      const booking = await convertEnquiryToBooking({ enquiryId: id, ...parsed.data, actorId: user.id });
      await auditAdminAction({ actorId: user.id, action: "enquiry.convert_booking", entityType: "Enquiry", entityId: id, ip });
      return apiSuccess(booking);
    } catch (error) {
      if (error instanceof Error && error.message.includes("already converted")) {
        return apiError(409, "conflict", error.message);
      }
      throw error;
    }
  });
}