import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { BookingDetailActions } from "@/components/admin/booking-detail-actions";
import { StatusBadge } from "@/components/admin/status-badge";
import { isDatabaseConfigured } from "@/config/env";
import { formatMinorUnits } from "@/lib/money";
import type { SupportedCurrency } from "@/lib/money";
import { propertyDateStamp } from "@/lib/stay-dates";
import { hasPermission } from "@/server/permissions/matrix";
import { connectToDatabase } from "@/server/db/mongoose";
import { EmailCommunicationList } from "@/components/admin/email-communication-list";
import { BookingModel, BookingRoomModel, RoomModel, RoomTypeModel } from "@/server/models/hospitality";
import { EmailNotificationModel } from "@/server/models";
import { getCurrentUser } from "@/server/services/auth-service";

type Props = { params: Promise<{ id: string }> };

export default function BookingDetailPage(props: Parameters<typeof BookingDetailPageContent>[0]) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <BookingDetailPageContent {...props} />
    </Suspense>
  );
}

async function BookingDetailPageContent({ params }: Props) {
  await connection();
  if (!isDatabaseConfigured()) notFound();
  const { id } = await params;
  await connectToDatabase();
  const booking = await BookingModel.findById(id).lean();
  if (!booking) notFound();
  const rooms = await BookingRoomModel.find({ bookingId: id }).lean();
  const roomTypes = await RoomTypeModel.find({ _id: { $in: rooms.map((room) => room.roomTypeId) } }).lean();
  const typeName = new Map(roomTypes.map((type) => [String(type._id), type.name]));
  const physicalRooms = await RoomModel.find({ archivedAt: null }).sort({ sortOrder: 1, code: 1 }).lean();
  const user = await getCurrentUser();
  const assignedRoomDocs = booking.roomIds?.length
    ? physicalRooms.filter((room) => booking.roomIds!.map(String).includes(String(room._id)))
    : [];

  const roomOptions = physicalRooms.map((room) => ({
    id: String(room._id),
    label: `${room.code} · ${typeName.get(String(room.roomTypeId)) ?? "Room"}`,
    housekeepingStatus: room.housekeepingStatus,
  }));
  const emailRows = await EmailNotificationModel.find({ bookingId: id }).sort({ createdAt: -1 }).lean();
  const communications = emailRows.map((row) => ({
    id: String(row._id),
    template: row.template,
    recipient: row.recipient,
    deliveryStatus: row.deliveryStatus,
    sentAt: row.sentAt ? row.sentAt.toISOString() : null,
    failureMessage: row.failureMessage ?? "",
    attemptCount: row.attemptCount ?? 0,
  }));
  const canRetryEmail = Boolean(user && hasPermission(user.role, "email.retry"));

  const assignedRooms = assignedRoomDocs.map((room) => ({
    code: room.code,
    housekeepingStatus: room.housekeepingStatus,
  }));

  return (
    <div className="space-y-6">
      <AdminHeading
        eyebrow="Reservations"
        title={booking.reference}
        description={`${booking.guestName} · ${booking.guestEmail}`}
      />
      <div className="flex flex-wrap gap-2">
        <StatusBadge value={booking.status} />
        <StatusBadge value={booking.paymentStatus} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4 rounded-2xl border border-line bg-white p-5 text-sm leading-7">
          <p>
            Stay: {booking.checkIn} → {booking.checkOut} ({booking.nights} nights)
          </p>
          <p>
            Guests: {booking.adults} adults{booking.children ? `, ${booking.children} children` : ""} ·{" "}
            {booking.roomCount} room(s)
          </p>
          <p>Total: {formatMinorUnits(booking.totalMinor, booking.currency as SupportedCurrency)}</p>
          {booking.specialRequests ? <p className="text-muted">Requests: {booking.specialRequests}</p> : null}
          <div>
            <p className="font-medium text-charcoal">Requested rooms</p>
            <ul className="mt-2 list-disc pl-5">
              {rooms.map((room) => (
                <li key={String(room._id)}>
                  {typeName.get(String(room.roomTypeId)) ?? "Room"} ·{" "}
                  {formatMinorUnits(room.subtotalMinor, booking.currency as SupportedCurrency)}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <BookingDetailActions
          bookingId={id}
          status={booking.status}
          checkInDate={booking.checkIn}
          propertyToday={propertyDateStamp()}
          roomOptions={roomOptions}
          assignedRooms={assignedRooms}
          roomCount={booking.roomCount}
          canHousekeepingOverride={Boolean(user && hasPermission(user.role, "bookings.check-in.housekeeping-override"))}
        />
      </div>
      <section className="space-y-2">
        <h2 className="text-lg">Communication history</h2>
        <EmailCommunicationList rows={communications} canRetry={canRetryEmail} />
      </section>
    </div>
  );
}