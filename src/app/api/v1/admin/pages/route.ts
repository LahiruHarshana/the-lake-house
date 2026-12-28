import { connection } from "next/server";
import { apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { listPages } from "@/server/services/page-cms-service";

export async function GET() {
  await connection();
  return withAdminRead("content.read", async () => apiSuccess(await listPages()));
}