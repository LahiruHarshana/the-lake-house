import { AdminHeading } from "@/components/admin/admin-heading";
import { ReportsPanel } from "@/components/admin/reports-panel";

export default function BookingsReportPage() {
  return (
    <div>
      <AdminHeading eyebrow="Reports" title="Booking report" description="Counts and listing by created date range." />
      <ReportsPanel kind="bookings" />
    </div>
  );
}