import { connection } from "next/server";
import { apiError, apiSuccess, assertSameOrigin, clientAddress, OriginError } from "@/lib/api";
import { logoutCurrentUser } from "@/server/services/auth-service";

export async function POST(request: Request) {
  await connection();
  try {
    assertSameOrigin(request);
    await logoutCurrentUser(clientAddress(request));
    return apiSuccess({ signedOut: true });
  } catch (error) {
    if (error instanceof OriginError) return apiError(403, "origin", error.message);
    return apiError(500, "logout_failed", "Sign-out could not be completed.");
  }
}
