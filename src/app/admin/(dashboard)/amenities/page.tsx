import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AmenityAdminPanel } from "@/components/admin/amenity-admin-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listAmenities } from "@/server/services/amenity-service";

export default function AmenitiesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <AmenitiesPageContent />
    </Suspense>
  );
}

async function AmenitiesPageContent() {
  await connection();
  const items = isDatabaseConfigured() ? await listAmenities({}).catch(() => []) : [];
  return (
    <div>
      <AdminHeading eyebrow="Accommodation" title="Amenities" description="Reusable facilities for room types and property pages." />
      <AmenityAdminPanel initial={items} />
    </div>
  );
}