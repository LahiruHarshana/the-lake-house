import { connection } from "next/server";
import { roomTypeInputSchema } from "@/features/rooms/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { getRoomTypeById, updateRoomType } from "@/server/services/room-type-service";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("rooms.read", async () => {
    const room = await getRoomTypeById(id);
    if (!room) return apiError(404, "not_found", "Room type not found.");
    return apiSuccess(room);
  });
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "rooms.write", async ({ user, ip }) => {
    const body = await request.json().catch(() => null);
    const parsed = roomTypeInputSchema.safeParse(body);
    if (!parsed.success) return apiError(400, "invalid_request", "Check the room form.", parsed.error.issues);
    const draftOnly = { ...parsed.data };
    delete draftOnly.publicationStatus;
    const room = await updateRoomType(id, draftOnly, user.id);
    if (!room) return apiError(404, "not_found", "Room type not found.");
    await auditAdminAction({
      actorId: user.id,
      action: "room_type.updated",
      entityType: "roomType",
      entityId: room.id,
      ip,
    });
    return apiSuccess(room);
  });
}