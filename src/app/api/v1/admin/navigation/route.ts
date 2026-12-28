import { connection } from "next/server";
import { z } from "zod";
import { navigationPlacements } from "@/server/models/enums";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { getAdminNavigation, updateAdminNavigation } from "@/server/services/navigation-admin-service";

const itemSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1).max(80),
  href: z.string().min(1).max(300),
  visible: z.boolean(),
  sortOrder: z.number().int(),
  placement: z.enum(navigationPlacements),
  openInNewTab: z.boolean(),
});

const patchSchema = z.object({ items: z.array(itemSchema).max(40) });

export async function GET() {
  await connection();
  return withAdminRead("content.read", async () => apiSuccess(await getAdminNavigation()));
}

export async function PATCH(request: Request) {
  await connection();
  return withAdminMutation(request, "content.publish", async ({ user, ip }) => {
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid navigation.");
    const result = await updateAdminNavigation(parsed.data.items);
    await auditAdminAction({ actorId: user.id, action: "navigation.updated", entityType: "navigation", entityId: "primary", ip });
    return apiSuccess(result);
  });
}