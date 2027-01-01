import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { archiveRatePlan, RatePlanConflictError, updateRatePlan } from "@/server/services/rate-admin-service";

type Params = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  code: z.string().optional(),
  name: z.string().optional(),
  description: z.string().optional(),
  nightlyAmountMinor: z.number().int().positive().optional(),
  effectiveFrom: z.string().nullable().optional(),
  effectiveTo: z.string().nullable().optional(),
  active: z.boolean().optional(),
  archive: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid rate plan update.");
  return withAdminMutation(request, "rates.manage", async ({ user, ip }) => {
    if (parsed.data.archive) {
      const plan = await archiveRatePlan(id);
      await auditAdminAction({ actorId: user.id, action: "rate_plan.archived", entityType: "RatePlan", entityId: id, ip });
      return apiSuccess(plan);
    }
    const patch = { ...parsed.data };
    delete patch.archive;
    try {
      const plan = await updateRatePlan(id, patch, user.id);
      await auditAdminAction({ actorId: user.id, action: "rate_plan.updated", entityType: "RatePlan", entityId: id, ip });
      return apiSuccess(plan);
    } catch (error) {
      if (error instanceof RatePlanConflictError) {
        return apiError(409, "conflict", error.message);
      }
      throw error;
    }
  });
}