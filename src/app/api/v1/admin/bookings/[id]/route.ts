import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { withAdminRead } from "@/lib/admin-route";
import { connectToDatabase } from "@/server/db/mongoose";
import { BookingModel, BookingRoomModel, BookingStatusHistoryModel } from "@/server/models/hospitality";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("bookings.read", async () => {
    await connectToDatabase();
    const booking = await BookingModel.findById(id).lean();
    if (!booking) return apiError(404, "not_found", "Booking not found.");
    const [rooms, history] = await Promise.all([
      BookingRoomModel.find({ bookingId: id }).lean(),
      BookingStatusHistoryModel.find({ bookingId: id }).sort({ createdAt: -1 }).lean(),
    ]);
    return apiSuccess({ booking, rooms, history });
  });
}