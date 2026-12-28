import { connection } from "next/server";
import { updateAccountSchema } from "@/features/users/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { getAccountProfile, updateAccountName } from "@/server/services/account-service";

export async function GET() {
  await connection();
  return withAdminRead("dashboard.read", async ({ user }) => {
    const profile = await getAccountProfile(user.id);
    if (!profile) return apiError(404, "not_found", "Account not found.");
    return apiSuccess(profile);
  });
}

export async function PATCH(request: Request) {
  await connection();
  const parsed = updateAccountSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid account update.");
  return withAdminMutation(request, "dashboard.read", async ({ user, ip }) => {
    const updated = await updateAccountName(user.id, parsed.data.name);
    if (!updated) return apiError(404, "not_found", "Account not found.");
    await auditAdminAction({ actorId: user.id, action: "account.updated", entityType: "User", entityId: user.id, ip });
    return apiSuccess(updated);
  });
}