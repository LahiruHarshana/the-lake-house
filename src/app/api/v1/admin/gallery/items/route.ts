import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createGalleryItem, listGalleryItems } from "@/server/services/gallery-admin-service";

const createSchema = z.object({
  categoryId: z.string().regex(/^[a-f\d]{24}$/i),
  mediaId: z.string().regex(/^[a-f\d]{24}$/i),
  caption: z.string().max(500).optional(),
  alt: z.string().max(240).optional(),
  sortOrder: z.number().int().optional(),
});

export async function GET(request: Request) {
  await connection();
  const categoryId = new URL(request.url).searchParams.get("categoryId") ?? undefined;
  return withAdminRead("content.read", async () => apiSuccess(await listGalleryItems(categoryId)));
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "content.write", async () => {
    const parsed = createSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid gallery item.");
    const item = await createGalleryItem(parsed.data);
    return apiSuccess(item, 201);
  });
}