import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { consumeRateLimit } from "@/lib/rate-limit";
import { verifySmtpLiveDelivery } from "@/server/services/integration-verification-service";

const bodySchema = z.object({ to: z.email() });

export async function POST(request: Request) {
  await connection();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = consumeRateLimit(`health-smtp-verify:${ip}`, 3, 10 * 60 * 1000);
  if (!limit.allowed) return apiError(429, "rate_limited", "Too many SMTP verification attempts.");
  return withAdminMutation(request, "email.test", async ({ user, ip: actorIp }) => {
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Enter a valid recipient address.");
    const result = await verifySmtpLiveDelivery(parsed.data.to);
    await auditAdminAction({
      actorId: user.id,
      action: "integration.smtp_verified",
      entityType: "email",
      metadata: { status: result.status, to: parsed.data.to },
      ip: actorIp,
    });
    return apiSuccess(result);
  });
}