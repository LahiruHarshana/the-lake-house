import "server-only";

import { randomBytes } from "node:crypto";
import { connectToDatabase } from "@/server/db/mongoose";
import { BookingModel, PaymentModel } from "@/server/models/hospitality";
import type { paymentStatuses } from "@/server/models/enums";

type PaymentStatus = (typeof paymentStatuses)[number];

function paymentRef() {
  return `PAY-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function listPayments(query?: { bookingId?: string; limit?: number }) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { recordStatus: "ACTIVE" };
  if (query?.bookingId) filter.bookingId = query.bookingId;
  const limit = Math.min(query?.limit ?? 100, 200);
  return PaymentModel.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
}

export async function recalculateBookingPaymentStatus(bookingId: string) {
  const payments = await PaymentModel.find({ bookingId, recordStatus: "ACTIVE" });
  const booking = await BookingModel.findById(bookingId);
  if (!booking) throw new Error("Booking not found.");
  let paid = 0;
  let refunded = 0;
  for (const row of payments) {
    if (row.status === "PAID" || row.status === "PARTIALLY_PAID") paid += row.amountMinor;
    if (row.status === "REFUNDED" || row.status === "PARTIALLY_REFUNDED") refunded += row.amountMinor;
  }
  const netPaid = paid - refunded;
  booking.totalPaidMinor = Math.max(0, netPaid);
  let paymentStatus: PaymentStatus = "UNPAID";
  if (netPaid <= 0) paymentStatus = refunded > 0 ? "REFUNDED" : "UNPAID";
  else if (netPaid >= booking.totalMinor) paymentStatus = "PAID";
  else paymentStatus = "PARTIALLY_PAID";
  booking.paymentStatus = paymentStatus;
  await booking.save();
  return booking.toObject();
}

export async function recordPayment(input: {
  bookingId: string;
  amountMinor: number;
  currency: string;
  method: string;
  providerReference?: string;
  note?: string;
  receivedBy: string;
  status?: PaymentStatus;
}) {
  await connectToDatabase();
  if (input.amountMinor <= 0) throw new Error("Amount must be positive.");
  const row = await PaymentModel.create({
    reference: paymentRef(),
    bookingId: input.bookingId,
    amountMinor: input.amountMinor,
    currency: input.currency,
    method: input.method,
    providerReference: input.providerReference ?? "",
    note: input.note ?? "",
    receivedBy: input.receivedBy,
    receivedAt: new Date(),
    status: input.status ?? "PAID",
    recordStatus: "ACTIVE",
  });
  await recalculateBookingPaymentStatus(input.bookingId);
  return row.toObject();
}

export async function reversePayment(input: {
  paymentId: string;
  amountMinor: number;
  reason: string;
  receivedBy: string;
}) {
  await connectToDatabase();
  const original = await PaymentModel.findById(input.paymentId);
  if (!original || original.recordStatus !== "ACTIVE") throw new Error("Payment not found.");
  const reversal = await PaymentModel.create({
    reference: paymentRef(),
    bookingId: original.bookingId,
    amountMinor: input.amountMinor,
    currency: original.currency,
    method: original.method,
    note: `Reversal: ${input.reason}`,
    receivedBy: input.receivedBy,
    receivedAt: new Date(),
    status: "REFUNDED",
    recordStatus: "ACTIVE",
  });
  await recalculateBookingPaymentStatus(String(original.bookingId));
  return reversal.toObject();
}