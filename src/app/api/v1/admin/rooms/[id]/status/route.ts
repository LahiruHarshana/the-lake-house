import { connection } from "next/server";
import { z } from "zod";
import { publicationStatuses } from "@/server/models/enums";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { setRoomTypeStatus } from "@/server/services/room-type-service";

const bodySchema = z.object({ status: z.enum(publicationStatuses) });

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const permission = "rooms.publish";
  return withAdminMutation(request, permission, async ({ user, ip }) => {
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Choose a valid publication status.");
    const room = await setRoomTypeStatus(id, parsed.data.status, user.id);
    if (!room) return apiError(404, "not_found", "Room type not found.");
    await auditAdminAction({
      actorId: user.id,
      action: `room_type.${parsed.data.status.toLowerCase()}`,
      entityType: "roomType",
      entityId: room.id,
      ip,
    });
    return apiSuccess(room);
  });
}