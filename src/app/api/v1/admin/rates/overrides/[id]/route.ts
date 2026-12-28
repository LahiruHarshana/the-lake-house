import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { archiveRateOverride, updateRateOverride } from "@/server/services/rate-admin-service";

type Params = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  nightlyAmountMinor: z.number().int().positive().optional(),
  reason: z.string().optional(),
  active: z.boolean().optional(),
  archive: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid override update.");
  return withAdminMutation(request, "rates.manage", async ({ user, ip }) => {
    if (parsed.data.archive) {
      const row = await archiveRateOverride(id);
      await auditAdminAction({ actorId: user.id, action: "rate_override.archived", entityType: "RateOverride", entityId: id, ip });
      return apiSuccess(row);
    }
    const patch = { ...parsed.data };
    delete patch.archive;
    const row = await updateRateOverride(id, patch, user.id);
    await auditAdminAction({ actorId: user.id, action: "rate_override.updated", entityType: "RateOverride", entityId: id, ip });
    return apiSuccess(row);
  });
}