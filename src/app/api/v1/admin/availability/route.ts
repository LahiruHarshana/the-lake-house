import { connection } from "next/server";
import { availabilityQuerySchema } from "@/features/booking/schema";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { listAssignablePhysicalRooms, searchAvailability } from "@/server/services/availability-service";
import { MissingApprovedRateError } from "@/server/services/pricing-service";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const parsed = availabilityQuerySchema.safeParse({
    checkIn: url.searchParams.get("checkIn"),
    checkOut: url.searchParams.get("checkOut"),
    adults: url.searchParams.get("adults") ?? "2",
    children: url.searchParams.get("children") ?? "0",
    rooms: url.searchParams.get("rooms") ?? "1",
    roomTypeId: url.searchParams.get("roomTypeId") ?? undefined,
  });
  if (!parsed.success) {
    return apiError(400, "invalid_request", "Invalid availability query.", parsed.error.issues.map((i) => i.message));
  }
  const assignable = url.searchParams.get("assignable") === "true";
  return withAdminRead("availability.read", async () => {
    try {
      if (assignable) {
        return apiSuccess(
          await listAssignablePhysicalRooms({
            checkIn: parsed.data.checkIn,
            checkOut: parsed.data.checkOut,
            roomTypeId: parsed.data.roomTypeId,
          }),
        );
      }
      return apiSuccess(
        await searchAvailability({
          checkIn: parsed.data.checkIn,
          checkOut: parsed.data.checkOut,
          adults: parsed.data.adults,
          children: parsed.data.children,
          roomCount: parsed.data.rooms,
          roomTypeId: parsed.data.roomTypeId,
        }),
      );
    } catch (error) {
      if (error instanceof MissingApprovedRateError) return apiError(503, "rates_unconfigured", error.message);
      if (error instanceof Error) return apiError(400, "invalid_request", error.message);
      return apiError(500, "search_failed", "Availability search failed.");
    }
  });
}