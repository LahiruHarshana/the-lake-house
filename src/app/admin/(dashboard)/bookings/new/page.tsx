import { AdminHeading } from "@/components/admin/admin-heading";
import { ManualBookingWizard } from "@/components/admin/manual-booking-wizard";

export default function NewBookingPage() {
  return (
    <div className="space-y-6">
      <AdminHeading
        eyebrow="Reservations"
        title="New booking"
        description="Create a manual reservation with live availability and approved pricing. Pending requests do not hold inventory until confirmed."
      />
      <ManualBookingWizard />
    </div>
  );
}