import { connection } from "next/server";
import { apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { reconcileMediaReferences } from "@/server/services/media-reference-service";

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "media.write", async ({ user, ip }) => {
    const result = await reconcileMediaReferences();
    await auditAdminAction({
      actorId: user.id,
      action: "media.reconcile",
      entityType: "mediaAsset",
      entityId: "all",
      ip,
      metadata: result,
    });
    return apiSuccess(result);
  });
}