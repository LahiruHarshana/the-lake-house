import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { isSafeHref } from "@/lib/slug";
import { getSiteSettings, updateSiteSettings } from "@/server/services/settings-service";

const safeUrlField = z
  .string()
  .max(500)
  .refine((value) => !value || isSafeHref(value), "Unsafe URL protocol.")
  .optional();

const settingsSchema = z
  .object({
    propertyName: z.string().max(160).optional(),
    tagline: z.string().max(240).optional(),
    propertyDescription: z.string().max(4000).optional(),
    contactEmail: z.string().email().optional().or(z.literal("")),
    enquiryEmail: z.string().email().optional().or(z.literal("")),
    phones: z.array(z.string()).optional(),
    whatsapp: z.string().max(40).optional(),
    address: z.string().max(500).optional(),
    mapsUrl: safeUrlField,
    bookingExplanation: z.string().max(2000).optional(),
    checkInInfo: z.string().max(500).optional(),
    checkOutInfo: z.string().max(500).optional(),
    defaultSeoTitle: z.string().max(160).optional(),
    defaultSeoDescription: z.string().max(320).optional(),
    footerBackgroundMediaId: z.string().nullable().optional(),
    footerHeading: z.string().max(160).optional(),
    footerDescription: z.string().max(600).optional(),
    footerCtaLabel: z.string().max(80).optional(),
    footerCtaHref: safeUrlField,
  })
  .strict();

export async function GET() {
  await connection();
  return withAdminRead("settings.read", async () => apiSuccess(await getSiteSettings()));
}

export async function PATCH(request: Request) {
  await connection();
  return withAdminMutation(request, "settings.write", async ({ user, ip }) => {
    const parsed = settingsSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Settings are invalid.", parsed.error.issues);
    const settings = await updateSiteSettings(parsed.data);
    await auditAdminAction({
      actorId: user.id,
      action: "settings.updated",
      entityType: "siteSettings",
      entityId: settings.id,
      ip,
    });
    return apiSuccess(settings);
  });
}