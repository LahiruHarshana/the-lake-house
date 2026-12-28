import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { deleteMediaAsset, updateMediaMetadata } from "@/server/services/media-asset-service";
import { getMediaUsageSummary } from "@/server/services/media-reference-service";

const patchSchema = z.object({
  alt: z.string().max(240).optional(),
  caption: z.string().max(500).optional(),
  category: z.string().max(80).optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const { withAdminRead } = await import("@/lib/admin-route");
  return withAdminRead("media.read", async () => {
    const usage = await getMediaUsageSummary(id);
    if (!usage) return apiError(404, "not_found", "Media asset not found.");
    return apiSuccess(usage);
  });
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "media.write", async ({ user, ip }) => {
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid metadata.");
    const asset = await updateMediaMetadata(id, parsed.data);
    if (!asset) return apiError(404, "not_found", "Media asset not found.");
    await auditAdminAction({ actorId: user.id, action: "media.updated", entityType: "mediaAsset", entityId: id, ip });
    return apiSuccess(asset);
  });
}

export async function DELETE(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "media.write", async ({ user, ip }) => {
    try {
      const result = await deleteMediaAsset(id);
      if (!result) return apiError(404, "not_found", "Media asset not found.");
      await auditAdminAction({ actorId: user.id, action: "media.deleted", entityType: "mediaAsset", entityId: id, ip });
      return apiSuccess(result);
    } catch (error) {
      if (error instanceof Error) return apiError(409, "in_use", error.message);
      return apiError(500, "delete_failed", "Media could not be deleted.");
    }
  });
}