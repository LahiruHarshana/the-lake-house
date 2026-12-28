import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createOffer, listAdminOffers } from "@/server/services/offer-admin-service";

export async function GET() {
  await connection();
  return withAdminRead("content.read", async () => {
    const offers = await listAdminOffers();
    return apiSuccess(offers);
  });
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "content.write", async ({ user, ip }) => {
    try {
      const body = await request.json();
      const offer = await createOffer(body, user.id);
      await auditAdminAction({
        actorId: user.id,
        action: "offer.created",
        entityType: "offer",
        entityId: offer.id,
        ip,
        metadata: { slug: offer.slug },
      });
      return apiSuccess(offer, 201);
    } catch (error) {
      return apiError(400, "invalid_request", error instanceof Error ? error.message : "Failed to create offer.");
    }
  });
}
