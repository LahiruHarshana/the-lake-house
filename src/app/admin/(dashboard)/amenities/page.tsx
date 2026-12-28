import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AmenityAdminPanel } from "@/components/admin/amenity-admin-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listAmenities } from "@/server/services/amenity-service";

export default async function AmenitiesPage() {
  await connection();
  const items = isDatabaseConfigured() ? await listAmenities({}).catch(() => []) : [];
  return (
    <div>
      <AdminHeading eyebrow="Accommodation" title="Amenities" description="Reusable facilities for room types and property pages." />
      <AmenityAdminPanel initial={items} />
    </div>
  );
}