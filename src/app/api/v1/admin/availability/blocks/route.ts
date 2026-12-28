import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { InventoryConflictError } from "@/server/db/with-transaction";
import { createAvailabilityBlock, listAvailabilityBlocks } from "@/server/services/availability-block-service";

const createSchema = z.object({
  roomId: z.string().min(1),
  startsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  blockType: z.enum(["MAINTENANCE", "OWNER_USE", "OPERATIONAL", "OTHER"]).default("MAINTENANCE"),
  reason: z.string().min(2).max(2000),
  internalNotes: z.string().max(4000).optional().default(""),
});

export async function GET() {
  await connection();
  return withAdminRead("availability.read", async () => apiSuccess(await listAvailabilityBlocks()));
}

export async function POST(request: Request) {
  await connection();
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid block.");
  return withAdminMutation(request, "availability.manage", async ({ user, ip }) => {
    try {
      const block = await createAvailabilityBlock({ ...parsed.data, createdBy: user.id });
      await auditAdminAction({ actorId: user.id, action: "availability.block.create", entityType: "AvailabilityBlock", entityId: String(block._id), ip });
      return apiSuccess(block, 201);
    } catch (error) {
      if (error instanceof InventoryConflictError) return apiError(409, "inventory_conflict", error.message);
      throw error;
    }
  });
}