import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess, assertSameOrigin, OriginError } from "@/lib/api";
import { AuthError, requirePermission } from "@/server/services/auth-service";
import { CloudinaryConfigError, createSignedUpload, MEDIA_FOLDERS } from "@/server/services/media-service";

const bodySchema = z.object({ folder: z.enum(MEDIA_FOLDERS) });

export async function POST(request: Request) {
  await connection();
  try {
    assertSameOrigin(request);
    await requirePermission("media.write");
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Choose a valid media folder.");
    return apiSuccess(createSignedUpload(parsed.data.folder));
  } catch (error) {
    if (error instanceof OriginError) return apiError(403, "origin", error.message);
    if (error instanceof AuthError) return apiError(401, "unauthorized", error.message);
    if (error instanceof CloudinaryConfigError) return apiError(503, "not_configured", error.message);
    return apiError(500, "sign_failed", "A signed upload could not be created.");
  }
}
