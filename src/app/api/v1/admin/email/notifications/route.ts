import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { listEmailNotifications } from "@/server/services/email-notification-admin-service";

const querySchema = z.object({
  status: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export async function GET(request: Request) {
  await connection();
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid filters.");
  return withAdminRead("settings.read", async () => apiSuccess(await listEmailNotifications(parsed.data)));
}