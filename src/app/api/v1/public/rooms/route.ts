import { connection } from "next/server";
import { apiSuccess } from "@/lib/api";
import { listPublicRooms } from "@/server/services/content-service";

export async function GET() {
  await connection();
  const result = await listPublicRooms();
  return apiSuccess(result);
}
