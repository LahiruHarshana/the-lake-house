import { connection } from "next/server";
import { apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { getSystemHealthDiagnostics } from "@/server/services/system-health-service";

export async function GET() {
  await connection();
  return withAdminRead("settings.read", async () => apiSuccess(await getSystemHealthDiagnostics()));
}