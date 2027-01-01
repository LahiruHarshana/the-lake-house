import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/admin-heading";
import { StatusBadge } from "@/components/admin/status-badge";
import { isDatabaseConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { BookingModel } from "@/server/models/hospitality";
import { propertyDateStamp } from "@/lib/stay-dates";

export default function ArrivalsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <ArrivalsPageContent />
    </Suspense>
  );
}

async function ArrivalsPageContent() {
  await connection();
  const today = propertyDateStamp();
  if (!isDatabaseConfigured()) {
    return <AdminHeading eyebrow="Operations" title="Arrivals" description="Database not configured." />;
  }
  await connectToDatabase();
  const items = await BookingModel.find({
    status: { $in: ["CONFIRMED", "CHECKED_IN"] },
    checkIn: { $gte: today },
  })
    .sort({ checkIn: 1 })
    .limit(40)
    .lean();
  return (
    <div>
      <AdminHeading eyebrow="Operations" title="Arrivals" description={`Expected arrivals from ${today}.`} />
      <ArrivalsList items={items} />
    </div>
  );
}

function ArrivalsList({ items }: { items: { _id: unknown; reference: string; guestName: string; checkIn: string; status: string; paymentStatus: string }[] }) {
  return (
    <div className="grid gap-2">
      {items.map((booking) => (
        <Link key={String(booking._id)} href={`/admin/bookings/${String(booking._id)}`} className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3 text-sm">
          <span>
            {booking.reference} · {booking.guestName} · {booking.checkIn}
          </span>
          <span className="flex gap-2">
            <StatusBadge value={booking.status} />
            <StatusBadge value={booking.paymentStatus} />
          </span>
        </Link>
      ))}
    </div>
  );
}