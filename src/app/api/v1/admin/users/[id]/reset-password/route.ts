import { connection } from "next/server";
import { adminResetPasswordSchema } from "@/features/users/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { resetStaffPassword, StaffAdminError } from "@/server/services/user-admin-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = adminResetPasswordSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Password must be at least 12 characters.");
  return withAdminMutation(request, "users.write", async ({ user, ip }) => {
    try {
      const row = await resetStaffPassword(user, id, parsed.data.password);
      if (!row) return apiError(404, "not_found", "Staff account not found.");
      await auditAdminAction({ actorId: user.id, action: "user.password_reset", entityType: "User", entityId: id, ip });
      return apiSuccess({ updated: true });
    } catch (error) {
      if (error instanceof StaffAdminError) return apiError(400, "staff_error", error.message);
      throw error;
    }
  });
}