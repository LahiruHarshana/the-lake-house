import { connection } from "next/server";
import { z } from "zod";
import { publicationStatuses } from "@/server/models/enums";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminMutation } from "@/lib/admin-route";
import { deleteGalleryItem, updateGalleryItem } from "@/server/services/gallery-admin-service";

const patchSchema = z.object({
  caption: z.string().max(500).optional(),
  alt: z.string().max(240).optional(),
  sortOrder: z.number().int().optional(),
  featured: z.boolean().optional(),
  publicationStatus: z.enum(publicationStatuses).optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.write", async () => {
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid update.");
    const item = await updateGalleryItem(id, parsed.data);
    if (!item) return apiError(404, "not_found", "Gallery item not found.");
    return apiSuccess(item);
  });
}

export async function DELETE(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.write", async () => {
    const item = await deleteGalleryItem(id);
    if (!item) return apiError(404, "not_found", "Gallery item not found.");
    return apiSuccess(item);
  });
}