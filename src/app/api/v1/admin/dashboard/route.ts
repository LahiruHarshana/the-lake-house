import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { getDashboardSnapshot } from "@/server/services/dashboard-service";
import { AuthError, requirePermission } from "@/server/services/auth-service";

export async function GET() {
  await connection();
  try {
    await requirePermission("dashboard.read");
    return apiSuccess(await getDashboardSnapshot());
  } catch (error) {
    if (error instanceof AuthError) return apiError(401, "unauthorized", error.message);
    return apiError(500, "dashboard_failed", "The dashboard could not be loaded.");
  }
}
