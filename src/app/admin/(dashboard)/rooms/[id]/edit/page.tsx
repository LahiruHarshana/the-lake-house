import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { RoomTypeEditor } from "@/components/admin/room-type-editor";
import { listAmenities } from "@/server/services/amenity-service";
import { getRoomTypeById } from "@/server/services/room-type-service";

type Params = { params: Promise<{ id: string }> };

export default function EditRoomTypePage(props: Parameters<typeof EditRoomTypePageContent>[0]) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <EditRoomTypePageContent {...props} />
    </Suspense>
  );
}

async function EditRoomTypePageContent({ params }: Params) {
  await connection();
  const { id } = await params;
  const [room, amenities] = await Promise.all([getRoomTypeById(id), listAmenities({}).catch(() => [])]);
  if (!room) notFound();
  return (
    <div>
      <AdminHeading eyebrow="Accommodation" title={room.name} description="Saving a published room updates the public Stay pages, including cover and gallery images." />
      <RoomTypeEditor
        room={{ ...room, publicationStatus: room.publicationStatus as RoomDetailStatus }}
        amenities={amenities}
      />
    </div>
  );
}

type RoomDetailStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";