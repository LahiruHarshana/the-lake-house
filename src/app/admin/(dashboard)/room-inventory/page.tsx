import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { PhysicalRoomPanel } from "@/components/admin/physical-room-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listPhysicalRooms } from "@/server/services/room-inventory-service";
import { listRoomTypes } from "@/server/services/room-type-service";

export default function RoomInventoryPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <RoomInventoryPageContent />
    </Suspense>
  );
}

async function RoomInventoryPageContent() {
  await connection();
  if (!isDatabaseConfigured()) {
    return (
      <div>
        <AdminHeading eyebrow="Accommodation" title="Physical rooms" description="Connect MongoDB to manage inventory." />
        <p className="rounded-3xl bg-white p-5 text-sm">MongoDB is not configured.</p>
      </div>
    );
  }

  const [data, roomTypes] = await Promise.all([
    listPhysicalRooms({ page: 1, limit: 100 }).catch(() => ({ items: [] })),
    listRoomTypes({ page: 1, limit: 100 }).catch(() => ({ items: [] })),
  ]);

  return (
    <div>
      <AdminHeading
        eyebrow="Accommodation"
        title="Physical rooms"
        description="Operational units for future reservation inventory (Phase 04)."
      />
      <PhysicalRoomPanel
        rooms={data.items}
        roomTypes={roomTypes.items.map((room) => ({ id: room.id, name: room.name }))}
      />
    </div>
  );
}