import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { getGuestProfile, updateGuest } from "@/server/services/guest-admin-service";

type Params = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().optional(),
  country: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("guests.read", async () => {
    const profile = await getGuestProfile(id);
    if (!profile) return apiError(404, "not_found", "Guest not found.");
    return apiSuccess(profile);
  });
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid guest update.");
  return withAdminMutation(request, "guests.manage", async ({ user, ip }) => {
    const guest = await updateGuest(id, parsed.data);
    await auditAdminAction({ actorId: user.id, action: "guest.update", entityType: "Guest", entityId: id, ip });
    return apiSuccess(guest);
  });
}