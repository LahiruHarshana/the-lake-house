import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { publishOffer, unpublishOffer } from "@/server/services/offer-admin-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.publish", async ({ user, ip }) => {
    let action: "publish" | "unpublish" = "publish";
    try {
      const body = (await request.json()) as { action?: string };
      if (body?.action === "unpublish") action = "unpublish";
    } catch {
      // empty body defaults to publish
    }
    const offer = action === "unpublish" ? await unpublishOffer(id, user.id) : await publishOffer(id, user.id);
    if (!offer) return apiError(404, "not_found", "Offer not found.");
    await auditAdminAction({
      actorId: user.id,
      action: action === "unpublish" ? "offer.unpublished" : "offer.published",
      entityType: "offer",
      entityId: offer.id,
      ip,
    });
    return apiSuccess(offer);
  });
}
