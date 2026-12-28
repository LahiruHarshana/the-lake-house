import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AvailabilityBlocksPanel } from "@/components/admin/availability-blocks-panel";
import { isDatabaseConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { RoomModel, RoomTypeModel } from "@/server/models/hospitality";
import { listAvailabilityBlocks } from "@/server/services/availability-block-service";

export default async function AvailabilityBlocksPage() {
  await connection();
  if (!isDatabaseConfigured()) {
    return <AdminHeading eyebrow="Reservations" title="Availability blocks" description="Database not configured." />;
  }
  await connectToDatabase();
  const [rooms, blocks, types] = await Promise.all([
    RoomModel.find({ archivedAt: null }).sort({ code: 1 }).lean(),
    listAvailabilityBlocks(),
    RoomTypeModel.find().lean(),
  ]);
  const typeName = new Map(types.map((type) => [String(type._id), type.name]));
  return (
    <div>
      <AdminHeading eyebrow="Reservations" title="Availability blocks" description="Maintenance and operational holds use the same conflict checks as reservations." />
      <AvailabilityBlocksPanel
        rooms={rooms.map((room) => ({ id: String(room._id), label: `${room.code} · ${typeName.get(String(room.roomTypeId)) ?? ""}` }))}
        initialBlocks={blocks as never[]}
      />
    </div>
  );
}