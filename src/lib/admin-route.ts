import "server-only";
import { apiError, assertSameOrigin, clientAddress, OriginError } from "@/lib/api";
import { AuthError, requirePermission } from "@/server/services/auth-service";
import { writeAudit } from "@/server/services/audit-service";
import type { Permission } from "@/server/permissions/matrix";
import type { SessionUser } from "@/types/session";

type AdminContext = {
  user: SessionUser;
  ip: string;
};

export async function withAdminMutation(
  request: Request,
  permission: Permission,
  handler: (ctx: AdminContext) => Promise<Response>,
) {
  const ip = clientAddress(request);
  try {
    assertSameOrigin(request);
    const user = await requirePermission(permission);
    return await handler({ user, ip });
  } catch (error) {
    if (error instanceof OriginError) return apiError(403, "origin", error.message);
    if (error instanceof AuthError) return apiError(401, "unauthorized", error.message);
    if (error instanceof Error && error.message.includes("duplicate key")) {
      return apiError(409, "conflict", "That value is already in use.");
    }
    if (error instanceof Error && error.message.includes("version")) {
      return apiError(409, "stale_revision", "This record was updated elsewhere. Reload and try again.");
    }
    if (error instanceof Error) {
      return apiError(400, "request_failed", error.message);
    }
    return apiError(500, "server_error", "The request could not be completed.");
  }
}

export async function withAdminRead(permission: Permission, handler: (ctx: AdminContext) => Promise<Response>) {
  const ip = "";
  try {
    const user = await requirePermission(permission);
    return await handler({ user, ip });
  } catch (error) {
    if (error instanceof AuthError) return apiError(401, "unauthorized", error.message);
    throw error;
  }
}

export async function auditAdminAction(input: {
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
}) {
  await writeAudit(input);
}