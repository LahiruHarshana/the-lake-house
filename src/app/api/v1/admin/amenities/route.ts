import { connection } from "next/server";
import { amenityInputSchema } from "@/features/amenities/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createAmenity, listAmenities } from "@/server/services/amenity-service";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? undefined;
  const active = url.searchParams.get("active");
  return withAdminRead("amenities.read", async () =>
    apiSuccess(await listAmenities({ q, active: active === "true" ? true : active === "false" ? false : undefined })),
  );
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "amenities.write", async ({ user, ip }) => {
    const parsed = amenityInputSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Check the amenity form.", parsed.error.issues);
    const amenity = await createAmenity(parsed.data);
    await auditAdminAction({
      actorId: user.id,
      action: "amenity.created",
      entityType: "amenity",
      entityId: amenity.id,
      ip,
    });
    return apiSuccess(amenity, 201);
  });
}