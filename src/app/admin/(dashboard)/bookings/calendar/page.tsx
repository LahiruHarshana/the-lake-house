import Link from "next/link";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ReservationCalendarPanel } from "@/components/admin/reservation-calendar-panel";
import { propertyDateStamp } from "@/lib/stay-dates";

export default async function BookingCalendarPage() {
  await connection();
  return (
    <div>
      <AdminHeading
        eyebrow="Reservations"
        title="Reservation calendar"
        description="Physical room rows with confirmed stays, blocks, and non-holding pending indicators."
        actions={
          <Link href="/admin/bookings/new" className="btn btn-line">
            New booking
          </Link>
        }
      />
      <ReservationCalendarPanel anchorDate={propertyDateStamp()} />
    </div>
  );
}