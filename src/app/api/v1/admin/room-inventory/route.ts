import { connection } from "next/server";
import { z } from "zod";
import { physicalRoomInputSchema } from "@/features/rooms/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createPhysicalRoom, listPhysicalRooms } from "@/server/services/room-inventory-service";

const querySchema = z.object({
  q: z.string().optional(),
  roomTypeId: z.string().optional(),
  operationalStatus: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid filters.");
  return withAdminRead("inventory.read", async () => apiSuccess(await listPhysicalRooms(parsed.data)));
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "inventory.write", async ({ user, ip }) => {
    const parsed = physicalRoomInputSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Check the physical room form.", parsed.error.issues);
    const room = await createPhysicalRoom(parsed.data);
    await auditAdminAction({
      actorId: user.id,
      action: "physical_room.created",
      entityType: "room",
      entityId: room.id,
      ip,
    });
    return apiSuccess(room, 201);
  });
}