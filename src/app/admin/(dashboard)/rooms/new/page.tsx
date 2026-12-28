import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { RoomTypeEditor } from "@/components/admin/room-type-editor";
import { listAmenities } from "@/server/services/amenity-service";

export default async function NewRoomTypePage() {
  await connection();
  const amenities = await listAmenities({}).catch(() => []);
  return (
    <div>
      <AdminHeading eyebrow="Accommodation" title="New room type" description="Save as draft until photographs and copy are verified." />
      <RoomTypeEditor amenities={amenities} />
    </div>
  );
}