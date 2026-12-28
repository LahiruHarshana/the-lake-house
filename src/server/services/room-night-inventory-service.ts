import "server-only";

import type mongoose from "mongoose";
import { eachStayNight } from "@/lib/stay-dates";
import { InventoryConflictError } from "@/server/db/with-transaction";
import {
  AvailabilityBlockModel,
  RoomModel,
  RoomNightInventoryModel,
} from "@/server/models/hospitality";

function blockCoversNight(block: { startsOn: string; endsOn: string }, night: string) {
  return night >= block.startsOn && night < block.endsOn;
}

export async function assertRoomsAvailableForStay(
  roomIds: string[],
  checkIn: string,
  checkOut: string,
  session?: mongoose.ClientSession,
) {
  const nights = eachStayNight(checkIn, checkOut);
  const rooms = await RoomModel.find({ _id: { $in: roomIds }, archivedAt: null }).session(session ?? null);
  if (rooms.length !== roomIds.length) {
    throw new Error("One or more physical rooms are invalid.");
  }
  for (const room of rooms) {
    if (room.operationalStatus !== "ACTIVE") {
      throw new InventoryConflictError(`Room ${room.code} is not available for booking.`);
    }
  }
  const [inventory, blocks] = await Promise.all([
    RoomNightInventoryModel.find({ roomId: { $in: roomIds }, night: { $in: nights } }).session(session ?? null),
    AvailabilityBlockModel.find({ roomId: { $in: roomIds } }).session(session ?? null),
  ]);
  if (inventory.length > 0) {
    throw new InventoryConflictError();
  }
  for (const roomId of roomIds) {
    const roomBlocks = blocks.filter((block) => String(block.roomId) === roomId);
    for (const night of nights) {
      if (roomBlocks.some((block) => blockCoversNight(block, night))) {
        throw new InventoryConflictError();
      }
    }
  }
}

export async function reserveRoomNights(input: {
  bookingId: string;
  roomIds: string[];
  checkIn: string;
  checkOut: string;
  session: mongoose.ClientSession;
}) {
  await assertRoomsAvailableForStay(input.roomIds, input.checkIn, input.checkOut, input.session);
  const nights = eachStayNight(input.checkIn, input.checkOut);
  const docs = input.roomIds.flatMap((roomId) =>
    nights.map((night) => ({
      roomId,
      night,
      bookingId: input.bookingId,
      status: "RESERVED" as const,
    })),
  );
  await RoomNightInventoryModel.insertMany(docs, { session: input.session });
}

export async function releaseRoomNights(
  bookingId: string,
  session?: mongoose.ClientSession,
) {
  await RoomNightInventoryModel.deleteMany({ bookingId }).session(session ?? null);
}