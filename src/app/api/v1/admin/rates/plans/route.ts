import { connection } from "next/server";
import { ratePlanInputSchema } from "@/features/rates/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createRatePlan, listRatePlans, RatePlanConflictError } from "@/server/services/rate-admin-service";

export async function GET(request: Request) {
  await connection();
  const includeArchived = new URL(request.url).searchParams.get("archived") === "true";
  return withAdminRead("rates.read", async () => apiSuccess(await listRatePlans(includeArchived)));
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "rates.manage", async ({ user, ip }) => {
    const parsed = ratePlanInputSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Check the rate plan form.", parsed.error.issues.map((i) => i.message));
    try {
      const plan = await createRatePlan({ ...parsed.data, updatedBy: user.id });
      await auditAdminAction({ actorId: user.id, action: "rate_plan.created", entityType: "RatePlan", entityId: plan.id, ip });
      return apiSuccess(plan, 201);
    } catch (error) {
      if (error instanceof RatePlanConflictError) {
        return apiError(409, "conflict", error.message);
      }
      throw error;
    }
  });
}