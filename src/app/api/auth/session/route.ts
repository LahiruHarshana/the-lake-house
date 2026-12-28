import { connection } from "next/server";
import { apiSuccess } from "@/lib/api";
import { getCurrentUser } from "@/server/services/auth-service";

export async function GET() {
  await connection();
  const user = await getCurrentUser();
  return apiSuccess({ user });
}
