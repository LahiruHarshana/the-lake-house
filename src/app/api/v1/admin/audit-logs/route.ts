import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { listAuditLogs } from "@/server/services/audit-service";

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  page: z.coerce.number().int().min(1).default(1),
  action: z.string().optional(),
  entityType: z.string().optional(),
  actorId: z.string().optional(),
  search: z.string().optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function GET(request: Request) {
  await connection();
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid audit filters.");
  return withAdminRead("audit.read", async () => apiSuccess(await listAuditLogs(parsed.data)));
}