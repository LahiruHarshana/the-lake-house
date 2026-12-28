import { connection } from "next/server";
import { apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { revokeOtherSessions } from "@/server/services/account-service";

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "dashboard.read", async ({ user, ip }) => {
    await revokeOtherSessions(user.id, true);
    await auditAdminAction({ actorId: user.id, action: "account.sessions_revoked", entityType: "User", entityId: user.id, ip });
    return apiSuccess({ revoked: true });
  });
}