import "server-only";

import { connectToDatabase } from "@/server/db/mongoose";
import { EmailNotificationModel } from "@/server/models";
import { BookingModel, GuestModel, PaymentModel } from "@/server/models/hospitality";

export async function listGuests(query?: { search?: string; limit?: number; skip?: number }) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (query?.search) {
    const term = query.search.trim();
    filter.$or = [
      { email: new RegExp(term, "i") },
      { firstName: new RegExp(term, "i") },
      { lastName: new RegExp(term, "i") },
      { phone: new RegExp(term, "i") },
    ];
  }
  const limit = Math.min(query?.limit ?? 50, 100);
  const skip = query?.skip ?? 0;
  const [items, total] = await Promise.all([
    GuestModel.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
    GuestModel.countDocuments(filter),
  ]);
  return { items, total, limit, skip };
}

export async function getGuestProfile(id: string) {
  await connectToDatabase();
  const guest = await GuestModel.findById(id).lean();
  if (!guest) return null;
  const bookings = await BookingModel.find({ guestId: id }).sort({ checkIn: -1 }).lean();
  const bookingIds = bookings.map((row) => row._id);
  const payments = await PaymentModel.find({ bookingId: { $in: bookingIds }, recordStatus: "ACTIVE" }).lean();
  const completedStays = bookings.filter((row) => row.status === "CHECKED_OUT").length;
  const communications = await EmailNotificationModel.find({
    $or: [{ bookingId: { $in: bookingIds } }, { recipient: guest.email }],
  })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return {
    guest,
    bookings,
    payments,
    completedStays,
    communications: communications.map((row) => ({
      id: String(row._id),
      template: row.template,
      recipient: row.recipient,
      deliveryStatus: row.deliveryStatus,
      sentAt: row.sentAt,
      failureMessage: row.failureMessage ?? "",
      createdAt: row.createdAt,
      bookingId: row.bookingId ? String(row.bookingId) : null,
    })),
  };
}

export async function updateGuest(
  id: string,
  patch: Partial<{ firstName: string; lastName: string; phone: string; country: string; notes: string }>,
) {
  await connectToDatabase();
  const guest = await GuestModel.findById(id);
  if (!guest) throw new Error("Guest not found.");
  Object.assign(guest, patch);
  await guest.save();
  return guest.toObject();
}