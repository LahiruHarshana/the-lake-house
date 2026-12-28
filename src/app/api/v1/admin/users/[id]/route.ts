import { connection } from "next/server";
import { updateStaffUserSchema } from "@/features/users/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { getStaffUser, StaffAdminError, updateStaffUser } from "@/server/services/user-admin-service";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("users.read", async () => {
    const row = await getStaffUser(id);
    if (!row) return apiError(404, "not_found", "Staff account not found.");
    return apiSuccess(row);
  });
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = updateStaffUserSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid staff update.");
  return withAdminMutation(request, "users.write", async ({ user, ip }) => {
    try {
      const row = await updateStaffUser(user, id, parsed.data);
      if (!row) return apiError(404, "not_found", "Staff account not found.");
      await auditAdminAction({
        actorId: user.id,
        action: "user.updated",
        entityType: "User",
        entityId: id,
        ip,
        metadata: parsed.data,
      });
      return apiSuccess(row);
    } catch (error) {
      if (error instanceof StaffAdminError) return apiError(400, "staff_error", error.message);
      throw error;
    }
  });
}