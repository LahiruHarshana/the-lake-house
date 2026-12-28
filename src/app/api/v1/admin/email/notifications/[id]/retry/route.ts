import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { retryEmailNotification } from "@/server/services/email-notification-admin-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "email.retry", async ({ user, ip }) => {
    try {
      const record = await retryEmailNotification(id);
      if (!record) return apiError(404, "not_found", "Notification not found.");
      await auditAdminAction({
        actorId: user.id,
        action: "email.retry",
        entityType: "emailNotification",
        entityId: id,
        ip,
      });
      return apiSuccess({ id, deliveryStatus: record.deliveryStatus });
    } catch (error) {
      if (error instanceof Error) return apiError(400, "retry_failed", error.message);
      return apiError(500, "retry_failed", "Retry could not be completed.");
    }
  });
}