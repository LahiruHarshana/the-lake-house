import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { isBookingEngineDeploymentEnabled } from "@/config/env";
import { assessBookingReadiness } from "@/server/services/booking-readiness-service";
import { getBookingSettings, updateBookingSettings } from "@/server/services/booking-settings-service";

const patchSchema = z
  .object({
    engineOperational: z.boolean().optional(),
    guestInstructions: z.string().max(8000).optional(),
    notificationRecipients: z.array(z.email()).max(12).optional(),
    minimumStayNights: z.number().int().min(1).max(30).optional(),
    maximumStayNights: z.number().int().min(1).max(60).nullable().optional(),
  })
  .strict();

export async function GET() {
  await connection();
  return withAdminRead("settings.read", async () =>
    apiSuccess({
      settings: await getBookingSettings(),
      deploymentFlagEnabled: isBookingEngineDeploymentEnabled(),
      readiness: await assessBookingReadiness(),
    }),
  );
}

export async function PATCH(request: Request) {
  await connection();
  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid booking settings.");
  if (parsed.data.engineOperational && !isBookingEngineDeploymentEnabled()) {
    return apiError(
      403,
      "deployment_locked",
      "BOOKING_ENGINE_ENABLED must be true in the deployment environment before the engine can run.",
    );
  }
  return withAdminMutation(request, "settings.booking.manage", async ({ user, ip }) => {
    const settings = await updateBookingSettings(parsed.data);
    await auditAdminAction({
      actorId: user.id,
      action: "booking.settings.update",
      entityType: "BookingSettings",
      entityId: "default",
      metadata: parsed.data,
      ip,
    });
    return apiSuccess(settings);
  });
}