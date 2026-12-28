import { connection } from "next/server";
import { apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { verifyCloudinaryLiveUpload } from "@/server/services/integration-verification-service";

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "settings.write", async ({ user, ip }) => {
    const result = await verifyCloudinaryLiveUpload();
    await auditAdminAction({
      actorId: user.id,
      action: "integration.cloudinary_verified",
      entityType: "settings",
      metadata: { status: result.status },
      ip,
    });
    return apiSuccess(result);
  });
}