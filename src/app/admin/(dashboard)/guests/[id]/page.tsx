import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/admin-heading";
import { getGuestProfile } from "@/server/services/guest-admin-service";

type Props = { params: Promise<{ id: string }> };

export default function GuestDetailPage(props: Parameters<typeof GuestDetailPageContent>[0]) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <GuestDetailPageContent {...props} />
    </Suspense>
  );
}

async function GuestDetailPageContent({ params }: Props) {
  await connection();
  const { id } = await params;
  const profile = await getGuestProfile(id);
  if (!profile) notFound();
  const { guest, bookings, completedStays, communications } = profile;
  return (
    <div className="space-y-6">
      <AdminHeading eyebrow="Guests" title={`${guest.firstName} ${guest.lastName}`} description={guest.email} />
      <p className="text-sm text-muted">Completed stays: {completedStays}</p>
      <ul className="space-y-2 text-sm">
        {bookings.map((booking) => (
          <li key={String(booking._id)}>
            <Link href={`/admin/bookings/${String(booking._id)}`} className="underline">
              {booking.reference}
            </Link>{" "}
            · {booking.checkIn} → {booking.checkOut} · {booking.status}
          </li>
        ))}
      </ul>
      {guest.notes ? <p className="rounded-2xl border border-line bg-white p-4 text-sm">Notes: {guest.notes}</p> : null}
      <section className="space-y-2">
        <h2 className="text-lg">Communication history</h2>
        <ul className="space-y-2 text-sm">
          {communications.map((row) => (
            <li key={row.id} className="rounded-2xl border border-line bg-white px-4 py-3">
              <p className="font-medium">{row.template}</p>
              <p className="text-muted">
                {row.deliveryStatus} · {row.sentAt ? new Date(row.sentAt).toLocaleString() : "Not sent"}
              </p>
              {row.failureMessage ? <p className="text-red-700">{row.failureMessage}</p> : null}
            </li>
          ))}
          {communications.length === 0 ? <p className="text-muted">No recorded emails for this guest yet.</p> : null}
        </ul>
      </section>
    </div>
  );
}