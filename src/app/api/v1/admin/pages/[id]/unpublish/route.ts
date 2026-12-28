import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { unpublishPage } from "@/server/services/page-cms-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.publish", async ({ user, ip }) => {
    const page = await unpublishPage(id, user.id);
    if (!page) return apiError(404, "not_found", "Page not found.");
    await auditAdminAction({
      actorId: user.id,
      action: "page.unpublished",
      entityType: "page",
      entityId: page.id,
      ip,
    });
    return apiSuccess(page);
  });
}
