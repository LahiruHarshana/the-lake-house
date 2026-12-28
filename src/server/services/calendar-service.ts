import "server-only";

import { addCalendarDays, propertyDateStamp } from "@/lib/stay-dates";
import { connectToDatabase } from "@/server/db/mongoose";
import {
  AvailabilityBlockModel,
  BookingModel,
  RoomModel,
  RoomTypeModel,
} from "@/server/models/hospitality";
import { blockCoversNight } from "@/server/services/availability-block-service";

export type CalendarView = "day" | "week" | "month";

export async function buildReservationCalendar(input: {
  view: CalendarView;
  anchorDate: string;
  roomTypeId?: string;
}) {
  await connectToDatabase();
  const span =
    input.view === "day" ? 1 : input.view === "week" ? 7 : 31;
  const nights = Array.from({ length: span }, (_, index) => addCalendarDays(input.anchorDate, index));

  const roomFilter: Record<string, unknown> = { archivedAt: null };
  if (input.roomTypeId) roomFilter.roomTypeId = input.roomTypeId;
  const rooms = await RoomModel.find(roomFilter).sort({ sortOrder: 1, code: 1 }).lean();
  const roomIds = rooms.map((room) => room._id);
  const roomTypes = await RoomTypeModel.find({ _id: { $in: rooms.map((r) => r.roomTypeId) } }).lean();
  const typeNames = new Map(roomTypes.map((type) => [String(type._id), type.name]));

  const [bookings, blocks, pending] = await Promise.all([
    BookingModel.find({
      status: { $in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] },
      roomIds: { $in: roomIds },
      checkIn: { $lt: nights[nights.length - 1] ? addCalendarDays(nights[nights.length - 1], 1) : input.anchorDate },
      checkOut: { $gt: input.anchorDate },
    }).lean(),
    AvailabilityBlockModel.find({ roomId: { $in: roomIds } }).lean(),
    BookingModel.find({ status: "PENDING", checkIn: { $lt: addCalendarDays(input.anchorDate, span) }, checkOut: { $gt: input.anchorDate } }).lean(),
  ]);

  const cells = rooms.map((room) => {
    const rowId = String(room._id);
    const dayCells = nights.map((night) => {
      const booking = bookings.find(
        (item) =>
          item.roomIds?.map(String).includes(rowId) &&
          night >= item.checkIn &&
          night < item.checkOut,
      );
      const block = blocks.find((item) => String(item.roomId) === rowId && blockCoversNight(item, night));
      let status: "available" | "confirmed" | "checked_in" | "block" | "pending_nearby" = "available";
      let label = "Available";
      let bookingId: string | undefined;
      if (block) {
        status = "block";
        label = block.blockType || "Block";
      } else if (booking) {
        status = booking.status === "CHECKED_IN" ? "checked_in" : "confirmed";
        label = booking.reference;
        bookingId = String(booking._id);
      } else if (
        pending.some((item) => night >= item.checkIn && night < item.checkOut)
      ) {
        status = "pending_nearby";
        label = "Pending request (no hold)";
      }
      return { night, status, label, bookingId };
    });
    return {
      roomId: rowId,
      roomCode: room.code,
      roomTypeName: typeNames.get(String(room.roomTypeId)) ?? "",
      days: dayCells,
    };
  });

  return {
    anchorDate: input.anchorDate,
    view: input.view,
    today: propertyDateStamp(),
    nights,
    rows: cells,
    pendingCount: pending.length,
  };
}