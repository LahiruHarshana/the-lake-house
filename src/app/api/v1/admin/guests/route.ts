import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { listGuests } from "@/server/services/guest-admin-service";

const querySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid filters.");
  const skip = (parsed.data.page - 1) * parsed.data.limit;
  return withAdminRead("guests.read", async () => apiSuccess(await listGuests({ search: parsed.data.search, limit: parsed.data.limit, skip })));
}