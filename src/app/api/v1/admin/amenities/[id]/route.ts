import { connection } from "next/server";
import { amenityInputSchema } from "@/features/amenities/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { countRoomTypesUsingAmenity, deleteAmenity, updateAmenity } from "@/server/services/amenity-service";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("amenities.read", async () => apiSuccess({ roomTypeCount: await countRoomTypesUsingAmenity(id) }));
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "amenities.write", async ({ user, ip }) => {
    const parsed = amenityInputSchema.partial().safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid amenity.", parsed.error.issues);
    const amenity = await updateAmenity(id, parsed.data);
    if (!amenity) return apiError(404, "not_found", "Amenity not found.");
    await auditAdminAction({ actorId: user.id, action: "amenity.updated", entityType: "amenity", entityId: id, ip });
    return apiSuccess(amenity);
  });
}

export async function DELETE(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "amenities.write", async ({ user, ip }) => {
    try {
      await deleteAmenity(id);
      await auditAdminAction({ actorId: user.id, action: "amenity.deleted", entityType: "amenity", entityId: id, ip });
      return apiSuccess({ id });
    } catch (error) {
      if (error instanceof Error) return apiError(409, "in_use", error.message);
      return apiError(500, "delete_failed", "Amenity could not be deleted.");
    }
  });
}