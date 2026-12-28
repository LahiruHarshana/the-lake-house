import { connection } from "next/server";
import { z } from "zod";
import { cmsSectionsSchema } from "@/features/cms/sections";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { getPageById, savePageDraft } from "@/server/services/page-cms-service";

const patchSchema = z.object({
  draftSections: cmsSectionsSchema,
  seoTitle: z.string().max(160).optional(),
  seoDescription: z.string().max(320).optional(),
  revision: z.number().int().optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("content.read", async () => {
    const page = await getPageById(id);
    if (!page) return apiError(404, "not_found", "Page not found.");
    return apiSuccess(page);
  });
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.write", async ({ user, ip }) => {
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Page content is invalid.", parsed.error.issues);
    const page = await savePageDraft(id, { ...parsed.data, actorId: user.id });
    if (!page) return apiError(404, "not_found", "Page not found.");
    await auditAdminAction({
      actorId: user.id,
      action: "page.draft_saved",
      entityType: "page",
      entityId: page.id,
      ip,
    });
    return apiSuccess(page);
  });
}