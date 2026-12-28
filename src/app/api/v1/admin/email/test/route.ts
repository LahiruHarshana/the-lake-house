import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess, clientAddress } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { consumeRateLimit } from "@/lib/rate-limit";
import { sendTestEmail } from "@/server/services/email-service";

const bodySchema = z.object({ to: z.email() });

export async function POST(request: Request) {
  await connection();
  const ip = clientAddress(request);
  const limit = consumeRateLimit(`email-test:${ip}`, 3, 10 * 60 * 1000);
  if (!limit.allowed) return apiError(429, "rate_limited", "Too many test emails. Wait a few minutes.");
  return withAdminMutation(request, "email.test", async ({ user, ip: actorIp }) => {
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Enter a valid recipient address.");
    try {
      await sendTestEmail(parsed.data.to);
      await auditAdminAction({
        actorId: user.id,
        action: "email.test_sent",
        entityType: "email",
        metadata: { to: parsed.data.to },
        ip: actorIp,
      });
      return apiSuccess({ sent: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "SMTP delivery failed.";
      return apiError(503, "smtp_failed", message);
    }
  });
}