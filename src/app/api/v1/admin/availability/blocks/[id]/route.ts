import { connection } from "next/server";
import { apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { deleteAvailabilityBlock } from "@/server/services/availability-block-service";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "availability.manage", async ({ user, ip }) => {
    await deleteAvailabilityBlock(id);
    await auditAdminAction({ actorId: user.id, action: "availability.block.delete", entityType: "AvailabilityBlock", entityId: id, ip });
    return apiSuccess({ deleted: true });
  });
}