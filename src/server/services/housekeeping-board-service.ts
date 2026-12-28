import "server-only";

import { propertyDateStamp } from "@/lib/stay-dates";
import { connectToDatabase } from "@/server/db/mongoose";
import { AvailabilityBlockModel, BookingModel, RoomModel } from "@/server/models/hospitality";

export async function getHousekeepingBoard() {
  await connectToDatabase();
  const today = propertyDateStamp();
  const rooms = await RoomModel.find({ archivedAt: null })
    .sort({ sortOrder: 1, code: 1 })
    .populate("roomTypeId", "name slug")
    .lean();
  const activeBookings = await BookingModel.find({
    status: { $in: ["CONFIRMED", "CHECKED_IN"] },
    checkOut: { $gt: today },
  }).lean();
  const blocks = await AvailabilityBlockModel.find({ endsOn: { $gt: today } }).lean();

  const occupancyByRoom = new Map<string, { guestName: string; status: string; checkOut: string }>();
  for (const booking of activeBookings) {
    for (const roomId of booking.roomIds ?? []) {
      if (booking.status === "CHECKED_IN" || (booking.status === "CONFIRMED" && booking.checkIn <= today)) {
        occupancyByRoom.set(String(roomId), {
          guestName: booking.guestName,
          status: booking.status,
          checkOut: booking.checkOut,
        });
      }
    }
  }

  const nextArrivalByRoom = new Map<string, { guestName: string; checkIn: string }>();
  for (const booking of activeBookings) {
    if (booking.checkIn < today) continue;
    for (const roomId of booking.roomIds ?? []) {
      const existing = nextArrivalByRoom.get(String(roomId));
      if (!existing || booking.checkIn < existing.checkIn) {
        nextArrivalByRoom.set(String(roomId), { guestName: booking.guestName, checkIn: booking.checkIn });
      }
    }
  }

  return rooms.map((room) => {
    const roomId = String(room._id);
    const blocked = blocks.some(
      (block) =>
        String(block.roomId) === roomId && block.startsOn <= today && block.endsOn > today,
    );
    const roomType =
      room.roomTypeId && typeof room.roomTypeId === "object" && "name" in room.roomTypeId
        ? {
            id: String((room.roomTypeId as { _id: unknown })._id),
            name: (room.roomTypeId as { name?: string }).name ?? "",
          }
        : { id: String(room.roomTypeId), name: "" };
    return {
      id: roomId,
      code: room.code,
      name: room.name,
      roomType,
      operationalStatus: room.operationalStatus,
      housekeepingStatus: room.housekeepingStatus,
      occupancy: occupancyByRoom.get(roomId) ?? null,
      nextArrival: nextArrivalByRoom.get(roomId) ?? null,
      blockedToday: blocked,
      statusUpdatedAt: room.updatedAt,
      internalNotes: room.internalNotes ?? "",
    };
  });
}