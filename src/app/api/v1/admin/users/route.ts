import { connection } from "next/server";
import { z } from "zod";
import { createStaffUserSchema } from "@/features/users/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createStaffUser, listStaffUsers, StaffAdminError } from "@/server/services/user-admin-service";

const querySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export async function GET(request: Request) {
  await connection();
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid staff filters.");
  return withAdminRead("users.read", async () => apiSuccess(await listStaffUsers(parsed.data)));
}

export async function POST(request: Request) {
  await connection();
  const body = await request.json().catch(() => null);
  const parsed = createStaffUserSchema.safeParse(body);
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid staff account.", parsed.error.issues.map((i) => i.message));
  return withAdminMutation(request, "users.write", async ({ user, ip }) => {
    try {
      const created = await createStaffUser(user.role, parsed.data);
      await auditAdminAction({
        actorId: user.id,
        action: "user.created",
        entityType: "User",
        entityId: created.id,
        ip,
      });
      return apiSuccess(created, 201);
    } catch (error) {
      if (error instanceof StaffAdminError) return apiError(400, "staff_error", error.message);
      throw error;
    }
  });
}