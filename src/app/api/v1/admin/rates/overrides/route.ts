import { connection } from "next/server";
import { rateOverrideInputSchema } from "@/features/rates/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createRateOverride, listRateOverrides } from "@/server/services/rate-admin-service";

export async function GET(request: Request) {
  await connection();
  const includeArchived = new URL(request.url).searchParams.get("archived") === "true";
  return withAdminRead("rates.read", async () => apiSuccess(await listRateOverrides(includeArchived)));
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "rates.manage", async ({ user, ip }) => {
    const parsed = rateOverrideInputSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Check the override form.", parsed.error.issues.map((i) => i.message));
    const row = await createRateOverride({ ...parsed.data, updatedBy: user.id });
    await auditAdminAction({ actorId: user.id, action: "rate_override.created", entityType: "RateOverride", entityId: row.id, ip });
    return apiSuccess(row, 201);
  });
}