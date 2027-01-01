import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { AdminHeading } from "@/components/admin/admin-heading";
import { StatusBadge } from "@/components/admin/status-badge";
import { isDatabaseConfigured } from "@/config/env";
import { formatMinorUnits } from "@/lib/money";
import type { SupportedCurrency } from "@/lib/money";
import { listBookings } from "@/server/services/booking-service";

export default function BookingsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading bookings…</p>}>
      <BookingsContent />
    </Suspense>
  );
}

async function BookingsContent() {
  await connection();
  const data = isDatabaseConfigured()
    ? await listBookings({ limit: 40 })
    : { items: [], total: 0, limit: 40, skip: 0 };
  return (
    <div>
      <AdminHeading
        eyebrow="Reservations"
        title="Bookings"
        description="Pending requests and confirmed reservations. Pending items do not hold inventory."
        actions={
          <Link href="/admin/bookings/new" className="btn btn-forest">
            New booking
          </Link>
        }
      />
      <div className="grid gap-3">
        {data.items.map((booking) => (
          <Link
            key={String(booking._id)}
            href={`/admin/bookings/${String(booking._id)}`}
            className="rounded-2xl border border-line bg-white px-4 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">
                  {booking.reference} · {booking.guestName}
                </p>
                <p className="text-sm text-muted">
                  {booking.checkIn} → {booking.checkOut} · {booking.adults + booking.children} guests ·{" "}
                  {formatMinorUnits(booking.totalMinor, booking.currency as SupportedCurrency)}
                </p>
              </div>
              <StatusBadge value={booking.status} />
            </div>
          </Link>
        ))}
        {data.items.length === 0 ? (
          <p className="rounded-3xl bg-white p-5 text-sm text-muted">No reservations stored yet.</p>
        ) : null}
      </div>
    </div>
  );
}