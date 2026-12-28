import "server-only";

import { connectToDatabase } from "@/server/db/mongoose";
import { AdminNotificationModel, BookingModel, EnquiryModel, EmailNotificationModel } from "@/server/models";

async function upsertNotification(input: {
  type: string;
  title: string;
  body?: string;
  href?: string;
  entityType?: string;
  entityId?: string;
  idempotencyKey: string;
}) {
  await AdminNotificationModel.updateOne(
    { idempotencyKey: input.idempotencyKey },
    {
      $setOnInsert: {
        recipientId: null,
        type: input.type,
        title: input.title,
        body: input.body ?? "",
        href: input.href ?? "",
        entityType: input.entityType ?? "",
        entityId: input.entityId ?? "",
        readAt: null,
        idempotencyKey: input.idempotencyKey,
      },
    },
    { upsert: true },
  );
}

export async function syncOperationalNotifications() {
  await connectToDatabase();
  const [pendingBookings, openEnquiries, failedEmails] = await Promise.all([
    BookingModel.find({ status: "PENDING" }).sort({ createdAt: -1 }).limit(25).lean(),
    EnquiryModel.find({ status: { $in: ["NEW", "READ", "IN_PROGRESS"] } }).sort({ createdAt: -1 }).limit(25).lean(),
    EmailNotificationModel.find({ deliveryStatus: "FAILED" }).sort({ updatedAt: -1 }).limit(25).lean(),
  ]);
  for (const booking of pendingBookings) {
    await upsertNotification({
      type: "booking_request",
      title: `Pending booking ${booking.reference}`,
      body: `${booking.guestName} · ${booking.checkIn} → ${booking.checkOut}`,
      href: `/admin/bookings/${String(booking._id)}`,
      entityType: "Booking",
      entityId: String(booking._id),
      idempotencyKey: `booking:pending:${String(booking._id)}`,
    });
  }
  for (const enquiry of openEnquiries) {
    await upsertNotification({
      type: "enquiry",
      title: `Enquiry from ${enquiry.name}`,
      body: enquiry.type === "BOOKING_REQUEST" ? "Booking request enquiry" : "Contact enquiry",
      href: `/admin/enquiries/${String(enquiry._id)}`,
      entityType: "Enquiry",
      entityId: String(enquiry._id),
      idempotencyKey: `enquiry:open:${String(enquiry._id)}`,
    });
  }
  for (const email of failedEmails) {
    await upsertNotification({
      type: "email_failed",
      title: `Email delivery failed (${email.template})`,
      body: email.failureMessage?.slice(0, 200) ?? "Delivery failed",
      href: "/admin/email/notifications",
      entityType: "EmailNotification",
      entityId: String(email._id),
      idempotencyKey: `email:failed:${String(email._id)}`,
    });
  }
}

export async function listAdminNotifications(query: {
  unreadOnly?: boolean;
  type?: string;
  page: number;
  limit: number;
}) {
  await connectToDatabase();
  await syncOperationalNotifications();
  const filter: Record<string, unknown> = { recipientId: null };
  if (query.unreadOnly) filter.readAt = null;
  if (query.type) filter.type = query.type;
  const skip = (query.page - 1) * query.limit;
  const [items, total, unreadCount] = await Promise.all([
    AdminNotificationModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
    AdminNotificationModel.countDocuments(filter),
    AdminNotificationModel.countDocuments({ recipientId: null, readAt: null }),
  ]);
  return {
    items: items.map((row) => ({
      id: String(row._id),
      type: row.type,
      title: row.title,
      body: row.body,
      href: row.href,
      entityType: row.entityType,
      entityId: row.entityId,
      readAt: row.readAt,
      createdAt: row.createdAt,
    })),
    total,
    unreadCount,
    page: query.page,
    limit: query.limit,
  };
}

export async function markNotificationRead(id: string) {
  await connectToDatabase();
  await AdminNotificationModel.updateOne({ _id: id }, { $set: { readAt: new Date() } });
}

export async function markAllNotificationsRead() {
  await connectToDatabase();
  await AdminNotificationModel.updateMany({ recipientId: null, readAt: null }, { $set: { readAt: new Date() } });
}

export async function recordHousekeepingNotification(roomCode: string, status: string, roomId: string) {
  await upsertNotification({
    type: "housekeeping",
    title: `Housekeeping ${roomCode}: ${status}`,
    body: `Room unit status updated to ${status}.`,
    href: "/admin/housekeeping",
    entityType: "Room",
    entityId: roomId,
    idempotencyKey: `housekeeping:${roomId}:${status}:${new Date().toISOString().slice(0, 13)}`,
  });
}