import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createGalleryCategory, listGalleryCategories } from "@/server/services/gallery-admin-service";

const createSchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(80),
  description: z.string().max(500).optional(),
});

export async function GET() {
  await connection();
  return withAdminRead("content.read", async () => apiSuccess(await listGalleryCategories()));
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "content.write", async () => {
    const parsed = createSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid category.");
    const category = await createGalleryCategory(parsed.data);
    return apiSuccess(category, 201);
  });
}