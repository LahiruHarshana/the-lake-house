import { connection } from "next/server";
import { roomTypeInputSchema, roomTypeListQuerySchema } from "@/features/rooms/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createRoomType, listRoomTypes } from "@/server/services/room-type-service";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const parsed = roomTypeListQuerySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid list filters.");
  return withAdminRead("rooms.read", async () => {
    const data = await listRoomTypes({
      q: parsed.data.q,
      status: parsed.data.status,
      featured: parsed.data.featured === "true" ? true : parsed.data.featured === "false" ? false : undefined,
      page: parsed.data.page,
      limit: parsed.data.limit,
    });
    return apiSuccess(data);
  });
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "rooms.write", async ({ user, ip }) => {
    const body = await request.json().catch(() => null);
    const parsed = roomTypeInputSchema.safeParse(body);
    if (!parsed.success) return apiError(400, "invalid_request", "Check the room form.", parsed.error.issues);
    const room = await createRoomType(parsed.data, user.id);
    await auditAdminAction({
      actorId: user.id,
      action: "room_type.created",
      entityType: "roomType",
      entityId: room.id,
      ip,
    });
    return apiSuccess(room, 201);
  });
}