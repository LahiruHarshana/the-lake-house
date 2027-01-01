import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/admin-heading";
import { StatusBadge } from "@/components/admin/status-badge";
import { isDatabaseConfigured } from "@/config/env";
import { formatMinorUnits } from "@/lib/money";
import { connectToDatabase } from "@/server/db/mongoose";
import { BookingModel } from "@/server/models/hospitality";
import { propertyDateStamp } from "@/lib/stay-dates";

export default function DeparturesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <DeparturesPageContent />
    </Suspense>
  );
}

async function DeparturesPageContent() {
  await connection();
  const today = propertyDateStamp();
  if (!isDatabaseConfigured()) {
    return <AdminHeading eyebrow="Operations" title="Departures" description="Database not configured." />;
  }
  await connectToDatabase();
  const items = await BookingModel.find({
    status: { $in: ["CONFIRMED", "CHECKED_IN"] },
    checkOut: { $gte: today },
  })
    .sort({ checkOut: 1 })
    .limit(40)
    .lean();
  return (
    <div>
      <AdminHeading eyebrow="Operations" title="Departures" description={`Expected departures from ${today}.`} />
      <div className="grid gap-2">
        {items.map((booking) => (
          <Link key={String(booking._id)} href={`/admin/bookings/${String(booking._id)}`} className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3 text-sm">
            <span>
              {booking.reference} · {booking.guestName} · checkout {booking.checkOut} · outstanding{" "}
              {formatMinorUnits(Math.max(0, booking.totalMinor - (booking.totalPaidMinor ?? 0)), booking.currency as "LKR")}
            </span>
            <StatusBadge value={booking.paymentStatus} />
          </Link>
        ))}
      </div>
    </div>
  );
}