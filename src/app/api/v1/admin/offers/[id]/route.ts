import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import {
  archiveOffer,
  getAdminOfferById,
  updateOfferDraft,
} from "@/server/services/offer-admin-service";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("content.read", async () => {
    const offer = await getAdminOfferById(id);
    if (!offer) return apiError(404, "not_found", "Offer not found.");
    return apiSuccess(offer);
  });
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.write", async ({ user, ip }) => {
    try {
      const body = await request.json();
      const offer = await updateOfferDraft(id, body, user.id);
      if (!offer) return apiError(404, "not_found", "Offer not found.");
      await auditAdminAction({
        actorId: user.id,
        action: "offer.draft_saved",
        entityType: "offer",
        entityId: offer.id,
        ip,
      });
      return apiSuccess(offer);
    } catch (error) {
      return apiError(400, "invalid_request", error instanceof Error ? error.message : "Failed to update offer.");
    }
  });
}

export async function DELETE(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.publish", async ({ user, ip }) => {
    const archived = await archiveOffer(id, user.id);
    if (!archived) return apiError(404, "not_found", "Offer not found.");
    await auditAdminAction({
      actorId: user.id,
      action: "offer.archived",
      entityType: "offer",
      entityId: id,
      ip,
    });
    return apiSuccess({ archived: true });
  });
}
