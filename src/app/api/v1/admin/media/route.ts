import { connection } from "next/server";
import { mediaListQuerySchema, mediaRegisterSchema } from "@/features/media/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { listMediaAssets, registerUploadedMedia } from "@/server/services/media-asset-service";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const parsed = mediaListQuerySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid media filters.");
  return withAdminRead("media.read", async () => apiSuccess(await listMediaAssets(parsed.data)));
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "media.write", async ({ user, ip }) => {
    const parsed = mediaRegisterSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Upload metadata is invalid.", parsed.error.issues);
    try {
      const asset = await registerUploadedMedia({ ...parsed.data, uploadedBy: user.id });
      await auditAdminAction({
        actorId: user.id,
        action: "media.registered",
        entityType: "mediaAsset",
        entityId: asset.id,
        ip,
      });
      return apiSuccess(asset, 201);
    } catch (error) {
      if (error instanceof Error) return apiError(400, "invalid_upload", error.message);
      return apiError(500, "register_failed", "Media could not be registered.");
    }
  });
}