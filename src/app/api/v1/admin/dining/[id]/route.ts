import { connection } from "next/server";
import { z } from "zod";
import { publicationStatuses } from "@/server/models/enums";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { getDining, updateDining } from "@/server/services/dining-admin-service";

const schema = z.object({
  title: z.string().max(160).optional(),
  summary: z.string().max(500).optional(),
  description: z.string().max(8000).optional(),
  services: z.array(z.string().max(120)).optional(),
  mealInformation: z.string().max(2000).optional(),
  enquiryCtaLabel: z.string().max(80).optional(),
  enquiryCtaHref: z.string().max(300).optional(),
  coverImageId: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
  publicationStatus: z.enum(publicationStatuses).optional(),
  sortOrder: z.number().int().optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("content.read", async () => {
    const row = await getDining(id);
    if (!row) return apiError(404, "not_found", "Dining record not found.");
    return apiSuccess(row);
  });
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.write", async () => {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid dining content.");
    const row = await updateDining(id, parsed.data);
    if (!row) return apiError(404, "not_found", "Dining record not found.");
    return apiSuccess(row);
  });
}