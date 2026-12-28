import { connection } from "next/server";
import { physicalRoomInputSchema } from "@/features/rooms/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { archivePhysicalRoom, updatePhysicalRoom } from "@/server/services/room-inventory-service";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "inventory.write", async ({ user, ip }) => {
    const parsed = physicalRoomInputSchema.partial().safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid room unit.", parsed.error.issues);
    const room = await updatePhysicalRoom(id, parsed.data);
    if (!room) return apiError(404, "not_found", "Physical room not found.");
    if (parsed.data.housekeepingStatus) {
      const { recordHousekeepingNotification } = await import("@/server/services/admin-notification-service");
      await recordHousekeepingNotification(room.code, room.housekeepingStatus, room.id);
    }
    await auditAdminAction({ actorId: user.id, action: "physical_room.updated", entityType: "room", entityId: id, ip });
    return apiSuccess(room);
  });
}

export async function DELETE(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "inventory.write", async ({ user, ip }) => {
    const room = await archivePhysicalRoom(id);
    if (!room) return apiError(404, "not_found", "Physical room not found.");
    await auditAdminAction({ actorId: user.id, action: "physical_room.archived", entityType: "room", entityId: id, ip });
    return apiSuccess(room);
  });
}