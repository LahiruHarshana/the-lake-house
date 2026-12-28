import { connection } from "next/server";
import { changeOwnPasswordSchema } from "@/features/users/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { AccountError, changeOwnPassword } from "@/server/services/account-service";

export async function POST(request: Request) {
  await connection();
  const parsed = changeOwnPasswordSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Enter your current password and a new password of at least 12 characters.");
  return withAdminMutation(request, "dashboard.read", async ({ user, ip }) => {
    try {
      await changeOwnPassword(user.id, user.email, parsed.data.currentPassword, parsed.data.newPassword);
      await auditAdminAction({ actorId: user.id, action: "account.password_changed", entityType: "User", entityId: user.id, ip });
      return apiSuccess({ updated: true, reloginRequired: true });
    } catch (error) {
      if (error instanceof AccountError) return apiError(400, "account_error", error.message);
      throw error;
    }
  });
}