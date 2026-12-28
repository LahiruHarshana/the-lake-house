import { connection } from "next/server";
import { apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { getHousekeepingBoard } from "@/server/services/housekeeping-board-service";

export async function GET() {
  await connection();
  return withAdminRead("inventory.read", async () => apiSuccess(await getHousekeepingBoard()));
}