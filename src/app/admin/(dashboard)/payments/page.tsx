import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { PaymentRecordsPanel } from "@/components/admin/payment-records-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listPayments } from "@/server/services/payment-service";

export default function PaymentsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <PaymentsPageContent />
    </Suspense>
  );
}

async function PaymentsPageContent() {
  await connection();
  const payments = isDatabaseConfigured() ? await listPayments({ limit: 80 }) : [];
  return (
    <div>
      <AdminHeading eyebrow="Payments" title="Payment records" description="Pay-at-property ledger. No card processing." />
      <PaymentRecordsPanel
        initial={payments.map((row) => ({
          _id: String(row._id),
          reference: row.reference,
          bookingId: String(row.bookingId),
          amountMinor: row.amountMinor,
          currency: row.currency,
          status: row.status,
          method: row.method,
        }))}
      />
    </div>
  );
}