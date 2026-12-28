import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { getPublicRoom } from "@/server/services/content-service";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await context.params;
  const { room, origin } = await getPublicRoom(slug);
  if (!room) return apiError(404, "not_found", "That room is not published.");
  return apiSuccess({ room, origin });
}
