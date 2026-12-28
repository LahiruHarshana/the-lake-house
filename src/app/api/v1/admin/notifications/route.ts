import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminMutation, withAdminRead } from "@/lib/admin-route";
import {
  listAdminNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/server/services/admin-notification-service";

const querySchema = z.object({
  unreadOnly: z.coerce.boolean().optional(),
  type: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export async function GET(request: Request) {
  await connection();
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid notification filters.");
  return withAdminRead("notifications.read", async () => apiSuccess(await listAdminNotifications(parsed.data)));
}

export async function PATCH(request: Request) {
  await connection();
  const body = await request.json().catch(() => ({}));
  if (body?.action === "mark_all_read") {
    return withAdminMutation(request, "notifications.write", async () => {
      await markAllNotificationsRead();
      return apiSuccess({ updated: true });
    });
  }
  const id = typeof body?.id === "string" ? body.id : "";
  if (!id) return apiError(400, "invalid_request", "Notification id is required.");
  return withAdminMutation(request, "notifications.write", async () => {
    await markNotificationRead(id);
    return apiSuccess({ updated: true });
  });
}