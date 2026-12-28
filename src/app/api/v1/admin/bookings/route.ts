import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createAdminBooking, listBookings } from "@/server/services/booking-service";

const querySchema = z.object({
  status: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

const createSchema = z.object({
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  adults: z.number().int().min(1),
  children: z.number().int().min(0).default(0),
  rooms: z.array(z.object({ roomTypeId: z.string(), quantity: z.number().int().min(1) })).min(1),
  guestName: z.string().min(2),
  guestEmail: z.email(),
  guestPhone: z.string().min(6),
  guestCountry: z.string().optional(),
  specialRequests: z.string().optional(),
  source: z.enum(["ADMIN", "PHONE", "WHATSAPP"]).default("ADMIN"),
  confirm: z.boolean().default(false),
  physicalRoomIds: z.array(z.string()).optional(),
});

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid filters.");
  const skip = (parsed.data.page - 1) * parsed.data.limit;
  return withAdminRead("bookings.read", async () =>
    apiSuccess(await listBookings({ status: parsed.data.status, search: parsed.data.search, limit: parsed.data.limit, skip })),
  );
}

export async function POST(request: Request) {
  await connection();
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_request", "Invalid manual booking.");
  return withAdminMutation(request, "bookings.create", async ({ user, ip }) => {
    const booking = await createAdminBooking({ ...parsed.data, actorId: user.id });
    await auditAdminAction({ actorId: user.id, action: "booking.create", entityType: "Booking", entityId: String((booking as { _id: unknown })._id), ip });
    return apiSuccess(booking, 201);
  });
}