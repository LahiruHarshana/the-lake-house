import { connection } from "next/server";
import { seasonalRateInputSchema } from "@/features/rates/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createSeasonalRate, listSeasonalRates } from "@/server/services/rate-admin-service";

export async function GET(request: Request) {
  await connection();
  const includeArchived = new URL(request.url).searchParams.get("archived") === "true";
  return withAdminRead("rates.read", async () => apiSuccess(await listSeasonalRates(includeArchived)));
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "rates.manage", async ({ user, ip }) => {
    const parsed = seasonalRateInputSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Check the seasonal rate form.", parsed.error.issues.map((i) => i.message));
    const season = await createSeasonalRate(parsed.data);
    await auditAdminAction({ actorId: user.id, action: "seasonal_rate.created", entityType: "SeasonalRate", entityId: season.id, ip });
    return apiSuccess(season, 201);
  });
}