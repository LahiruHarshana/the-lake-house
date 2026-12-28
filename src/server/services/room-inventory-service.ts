import "server-only";
import { connectToDatabase } from "@/server/db/mongoose";
import { RoomModel, RoomTypeModel } from "@/server/models";
import type { physicalRoomInputSchema } from "@/features/rooms/schema";
import type { z } from "zod";

type PhysicalRoomInput = z.infer<typeof physicalRoomInputSchema>;

export async function listPhysicalRooms(query: {
  q?: string;
  roomTypeId?: string;
  operationalStatus?: string;
  housekeepingStatus?: string;
  page: number;
  limit: number;
}) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { archivedAt: null };
  if (query.roomTypeId) filter.roomTypeId = query.roomTypeId;
  if (query.operationalStatus) filter.operationalStatus = query.operationalStatus;
  if (query.housekeepingStatus) filter.housekeepingStatus = query.housekeepingStatus;
  if (query.q) {
    filter.$or = [
      { name: { $regex: query.q, $options: "i" } },
      { code: { $regex: query.q, $options: "i" } },
    ];
  }
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    RoomModel.find(filter).sort({ sortOrder: 1, code: 1 }).skip(skip).limit(query.limit).populate("roomTypeId", "name slug").lean(),
    RoomModel.countDocuments(filter),
  ]);
  return {
    items: items.map(serializePhysicalRoom),
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function createPhysicalRoom(input: PhysicalRoomInput) {
  await connectToDatabase();
  const roomType = await RoomTypeModel.findById(input.roomTypeId);
  if (!roomType) throw new Error("Room type not found.");
  const duplicate = await RoomModel.findOne({ code: input.code });
  if (duplicate) throw new Error("duplicate key code");
  const created = await RoomModel.create({
    name: input.name,
    roomNumber: input.roomNumber ?? "",
    code: input.code,
    roomTypeId: input.roomTypeId,
    operationalStatus: input.operationalStatus ?? "ACTIVE",
    housekeepingStatus: input.housekeepingStatus ?? "CLEAN",
    internalNotes: input.internalNotes ?? "",
    sortOrder: input.sortOrder ?? 0,
  });
  return serializePhysicalRoom(created.toObject());
}

export async function updatePhysicalRoom(id: string, input: Partial<PhysicalRoomInput>) {
  await connectToDatabase();
  const room = await RoomModel.findById(id);
  if (!room || room.archivedAt) return null;
  if (input.code && input.code !== room.code) {
    const duplicate = await RoomModel.findOne({ code: input.code, _id: { $ne: id } });
    if (duplicate) throw new Error("duplicate key code");
  }
  if (input.roomTypeId) {
    const roomType = await RoomTypeModel.findById(input.roomTypeId);
    if (!roomType) throw new Error("Room type not found.");
    room.roomTypeId = input.roomTypeId as unknown as typeof room.roomTypeId;
  }
  if (input.name !== undefined) room.name = input.name;
  if (input.roomNumber !== undefined) room.roomNumber = input.roomNumber;
  if (input.code !== undefined) room.code = input.code;
  if (input.operationalStatus !== undefined) room.operationalStatus = input.operationalStatus;
  if (input.housekeepingStatus !== undefined) room.housekeepingStatus = input.housekeepingStatus;
  if (input.internalNotes !== undefined) room.internalNotes = input.internalNotes;
  if (input.sortOrder !== undefined) room.sortOrder = input.sortOrder;
  await room.save();
  return serializePhysicalRoom(room.toObject());
}

export async function archivePhysicalRoom(id: string) {
  await connectToDatabase();
  const room = await RoomModel.findById(id);
  if (!room) return null;
  room.archivedAt = new Date();
  room.operationalStatus = "INACTIVE";
  await room.save();
  return serializePhysicalRoom(room.toObject());
}

function serializePhysicalRoom(item: {
  _id: unknown;
    name: string;
    roomNumber?: string;
    code: string;
  roomTypeId?: { _id?: unknown; name?: string; slug?: string } | unknown;
  operationalStatus: string;
  housekeepingStatus: string;
  internalNotes?: string;
  sortOrder?: number;
  updatedAt?: Date;
}) {
  const roomType =
    item.roomTypeId && typeof item.roomTypeId === "object" && item.roomTypeId !== null && "name" in item.roomTypeId
      ? {
          id: String((item.roomTypeId as unknown as { _id: unknown })._id),
          name: (item.roomTypeId as { name?: string }).name ?? "",
          slug: (item.roomTypeId as { slug?: string }).slug ?? "",
        }
      : { id: item.roomTypeId ? String(item.roomTypeId) : "", name: "", slug: "" };
  return {
    id: String(item._id),
    name: item.name,
    roomNumber: item.roomNumber ?? "",
    code: item.code,
    roomType,
    operationalStatus: item.operationalStatus,
    housekeepingStatus: item.housekeepingStatus,
    internalNotes: item.internalNotes ?? "",
    sortOrder: item.sortOrder ?? 0,
    updatedAt: item.updatedAt,
  };
}