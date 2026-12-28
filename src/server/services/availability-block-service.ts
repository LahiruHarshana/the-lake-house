import "server-only";

import type mongoose from "mongoose";
import { eachStayNight } from "@/lib/stay-dates";
import { InventoryConflictError, withMongoTransaction } from "@/server/db/with-transaction";
import { connectToDatabase } from "@/server/db/mongoose";
import { AvailabilityBlockModel, BookingModel, RoomNightInventoryModel } from "@/server/models/hospitality";

export async function listAvailabilityBlocks(query?: { roomId?: string }) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (query?.roomId) filter.roomId = query.roomId;
  return AvailabilityBlockModel.find(filter).sort({ startsOn: -1 }).lean();
}

export async function createAvailabilityBlock(input: {
  roomId: string;
  startsOn: string;
  endsOn: string;
  blockType: string;
  reason: string;
  internalNotes?: string;
  createdBy: string;
}) {
  if (input.endsOn <= input.startsOn) throw new Error("Block end must be after block start.");
  await connectToDatabase();
  return withMongoTransaction(async (session) => {
    const nights = eachStayNight(input.startsOn, input.endsOn);
    const inventory = await RoomNightInventoryModel.find({
      roomId: input.roomId,
      night: { $in: nights },
    }).session(session);
    if (inventory.length > 0) {
      throw new InventoryConflictError("A confirmed reservation already occupies part of this period.");
    }
    const bookings = await BookingModel.find({
      status: { $in: ["CONFIRMED", "CHECKED_IN"] },
      roomIds: input.roomId,
      checkIn: { $lt: input.endsOn },
      checkOut: { $gt: input.startsOn },
    }).session(session);
    if (bookings.length > 0) {
      throw new InventoryConflictError("A confirmed reservation conflicts with this block.");
    }
    const [block] = await AvailabilityBlockModel.create(
      [
        {
          ...input,
          createdBy: input.createdBy,
        },
      ],
      { session },
    );
    return block.toObject();
  });
}

export async function updateAvailabilityBlock(
  id: string,
  patch: Partial<{ startsOn: string; endsOn: string; blockType: string; reason: string; internalNotes: string }>,
) {
  await connectToDatabase();
  const existing = await AvailabilityBlockModel.findById(id);
  if (!existing) throw new Error("Block not found.");
  const merged = {
    roomId: String(existing.roomId),
    startsOn: patch.startsOn ?? existing.startsOn,
    endsOn: patch.endsOn ?? existing.endsOn,
    blockType: patch.blockType ?? existing.blockType,
    reason: patch.reason ?? existing.reason,
    internalNotes: patch.internalNotes ?? existing.internalNotes,
    createdBy: String(existing.createdBy ?? ""),
  };
  await deleteAvailabilityBlock(id);
  return createAvailabilityBlock(merged);
}

export async function deleteAvailabilityBlock(id: string) {
  await connectToDatabase();
  const block = await AvailabilityBlockModel.findByIdAndDelete(id);
  if (!block) throw new Error("Block not found.");
  return block;
}

export function blockCoversNight(block: { startsOn: string; endsOn: string }, night: string) {
  return night >= block.startsOn && night < block.endsOn;
}

export async function assertNoBlockConflict(
  roomId: string,
  checkIn: string,
  checkOut: string,
  session?: mongoose.ClientSession,
) {
  const blocks = await AvailabilityBlockModel.find({ roomId }).session(session ?? null);
  const nights = eachStayNight(checkIn, checkOut);
  for (const night of nights) {
    if (blocks.some((block) => blockCoversNight(block, night))) {
      throw new InventoryConflictError();
    }
  }
}