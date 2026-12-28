import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { archiveSeasonalRate, updateSeasonalRate } from "@/server/services/rate-admin-service";

type Params = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  name: z.string().optional(),
  startsOn: z.string().optional(),
  endsOn: z.string().optional(),
  nightlyAmountMinor: z.number().int().positive().optional(),
  priority: z.number().int().optional(),
  active: z.boolean().optional(),
  archive: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid seasonal rate update.");
  return withAdminMutation(request, "rates.manage", async ({ user, ip }) => {
    if (parsed.data.archive) {
      const season = await archiveSeasonalRate(id);
      await auditAdminAction({ actorId: user.id, action: "seasonal_rate.archived", entityType: "SeasonalRate", entityId: id, ip });
      return apiSuccess(season);
    }
    const patch = { ...parsed.data };
    delete patch.archive;
    const season = await updateSeasonalRate(id, patch);
    await auditAdminAction({ actorId: user.id, action: "seasonal_rate.updated", entityType: "SeasonalRate", entityId: id, ip });
    return apiSuccess(season);
  });
}