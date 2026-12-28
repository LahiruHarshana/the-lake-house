import { connection } from "next/server";
import { loginSchema } from "@/features/auth/schema";
import { apiError, apiSuccess, assertSameOrigin, clientAddress, OriginError } from "@/lib/api";
import { consumeRateLimit } from "@/lib/rate-limit";
import { AuthConfigError, AuthError, loginWithPassword } from "@/server/services/auth-service";

export async function POST(request: Request) {
  await connection();
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof OriginError) return apiError(403, "origin", error.message);
    throw error;
  }
  const ip = clientAddress(request);
  const limit = consumeRateLimit(`login:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return apiError(429, "rate_limited", "Too many sign-in attempts. Try again later.");
  }
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return apiError(400, "invalid_request", "Enter a valid email and a password of at least 12 characters.");
  try {
    const user = await loginWithPassword({
      ...parsed.data,
      ip,
      userAgent: request.headers.get("user-agent") ?? "",
    });
    return apiSuccess({ user: { name: user.name, role: user.role } });
  } catch (error) {
    if (error instanceof AuthConfigError) return apiError(503, "not_configured", error.message);
    if (error instanceof AuthError) return apiError(401, "unauthorized", error.message);
    return apiError(500, "login_failed", "Sign-in could not be completed.");
  }
}
