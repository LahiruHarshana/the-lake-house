import { AdminHeading } from "@/components/admin/admin-heading";
import { ReportsPanel } from "@/components/admin/reports-panel";

export default function OccupancyReportPage() {
  return (
    <div>
      <AdminHeading eyebrow="Reports" title="Occupancy report" description="Reserved and blocked room-nights; pending requests excluded." />
      <ReportsPanel kind="occupancy" />
    </div>
  );
}