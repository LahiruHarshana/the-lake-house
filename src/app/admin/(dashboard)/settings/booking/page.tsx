import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { BookingSettingsPanel } from "@/components/admin/booking-settings-panel";
import { isBookingEngineDeploymentEnabled, isDatabaseConfigured } from "@/config/env";
import { assessBookingReadiness } from "@/server/services/booking-readiness-service";
import { getBookingSettings } from "@/server/services/booking-settings-service";

export default function BookingSettingsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <BookingSettingsPageContent />
    </Suspense>
  );
}

async function BookingSettingsPageContent() {
  await connection();
  const settings = isDatabaseConfigured() ? await getBookingSettings() : null;
  const readiness = isDatabaseConfigured() ? await assessBookingReadiness() : null;
  return (
    <div>
      <AdminHeading
        eyebrow="Settings"
        title="Booking settings"
        description="Operational booking preferences. The deployment flag BOOKING_ENGINE_ENABLED must also be true before guests can book online."
      />
      <BookingSettingsPanel
        initialSettings={settings}
        deploymentFlagEnabled={isBookingEngineDeploymentEnabled()}
        readiness={readiness}
      />
    </div>
  );
}