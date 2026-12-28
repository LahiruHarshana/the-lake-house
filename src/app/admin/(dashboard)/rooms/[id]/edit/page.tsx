import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { RoomTypeEditor } from "@/components/admin/room-type-editor";
import { listAmenities } from "@/server/services/amenity-service";
import { getRoomTypeById } from "@/server/services/room-type-service";

type Params = { params: Promise<{ id: string }> };

export default async function EditRoomTypePage({ params }: Params) {
  await connection();
  const { id } = await params;
  const [room, amenities] = await Promise.all([getRoomTypeById(id), listAmenities({}).catch(() => [])]);
  if (!room) notFound();
  return (
    <div>
      <AdminHeading eyebrow="Accommodation" title={room.name} description="Changes to published room types appear on the public website after publishing." />
      <RoomTypeEditor
        room={{ ...room, publicationStatus: room.publicationStatus as RoomDetailStatus }}
        amenities={amenities}
      />
    </div>
  );
}

type RoomDetailStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";