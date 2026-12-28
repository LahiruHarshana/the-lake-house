import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { PaymentRecordsPanel } from "@/components/admin/payment-records-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listPayments } from "@/server/services/payment-service";

export default async function PaymentsPage() {
  await connection();
  const payments = isDatabaseConfigured() ? await listPayments({ limit: 80 }) : [];
  return (
    <div>
      <AdminHeading eyebrow="Payments" title="Payment records" description="Pay-at-property ledger. No card processing." />
      <PaymentRecordsPanel initial={payments as never[]} />
    </div>
  );
}