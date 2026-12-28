import { connection } from "next/server";
import { z } from "zod";
import { enquiryStatuses } from "@/server/models/enums";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { getEnquiry, updateEnquiry } from "@/server/services/enquiry-admin-service";

const patchSchema = z.object({
  status: z.enum(enquiryStatuses).optional(),
  internalNotes: z.string().max(4000).optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("enquiries.read", async () => {
    const enquiry = await getEnquiry(id);
    if (!enquiry) return apiError(404, "not_found", "Enquiry not found.");
    return apiSuccess(enquiry);
  });
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "enquiries.write", async ({ user, ip }) => {
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid enquiry update.");
    const enquiry = await updateEnquiry(id, parsed.data);
    if (!enquiry) return apiError(404, "not_found", "Enquiry not found.");
    await auditAdminAction({
      actorId: user.id,
      action: "enquiry.updated",
      entityType: "enquiry",
      entityId: enquiry.id,
      metadata: { status: enquiry.status },
      ip,
    });
    return apiSuccess(enquiry);
  });
}