import { connection } from "next/server";
import { z } from "zod";
import { experienceProviderTypes, publicationStatuses } from "@/server/models/enums";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { deleteExperience, getExperience, updateExperience } from "@/server/services/experience-admin-service";

const schema = z.object({
  title: z.string().min(2).max(160).optional(),
  slug: z.string().max(80).optional(),
  summary: z.string().max(500).optional(),
  description: z.string().max(8000).optional(),
  category: z.string().max(80).optional(),
  locationDescription: z.string().max(500).optional(),
  providerType: z.enum(experienceProviderTypes).optional(),
  providedByProperty: z.boolean().optional(),
  externalUrl: z.string().max(500).optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  publicationStatus: z.enum(publicationStatuses).optional(),
  coverImageId: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
  seoTitle: z.string().max(160).optional(),
  seoDescription: z.string().max(320).optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("content.read", async () => {
    const row = await getExperience(id);
    if (!row) return apiError(404, "not_found", "Experience not found.");
    return apiSuccess(row);
  });
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.write", async () => {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid experience.");
    const row = await updateExperience(id, parsed.data);
    if (!row) return apiError(404, "not_found", "Experience not found.");
    return apiSuccess(row);
  });
}

export async function DELETE(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.write", async ({ user, ip }) => {
    const deleted = await deleteExperience(id);
    if (!deleted) return apiError(404, "not_found", "Experience not found.");
    await auditAdminAction({
      actorId: user.id,
      action: "experience.deleted",
      entityType: "experience",
      entityId: id,
      ip,
    });
    return apiSuccess({ deleted: true, id });
  });
}