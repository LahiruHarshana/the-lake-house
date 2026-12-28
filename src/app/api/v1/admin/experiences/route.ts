import { connection } from "next/server";
import { z } from "zod";
import { experienceProviderTypes, publicationStatuses } from "@/server/models/enums";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createExperience, listExperiencesAdmin } from "@/server/services/experience-admin-service";

const schema = z.object({
  title: z.string().min(2).max(160),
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

export async function GET() {
  await connection();
  return withAdminRead("content.read", async () => apiSuccess(await listExperiencesAdmin()));
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "content.write", async () => {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid experience.", parsed.error.issues);
    const row = await createExperience(parsed.data);
    return apiSuccess(row, 201);
  });
}