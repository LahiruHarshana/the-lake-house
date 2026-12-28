import { AdminHeading } from "@/components/admin/admin-heading";
import { ReportsPanel } from "@/components/admin/reports-panel";

export default function PaymentsReportPage() {
  return (
    <div>
      <AdminHeading eyebrow="Reports" title="Payment report" description="Recorded pay-at-property payments and outstanding balances." />
      <ReportsPanel kind="payments" />
    </div>
  );
}