import "server-only";

import { getServerEnv, isEmailConfigured } from "@/config/env";
import { escapeHtml } from "@/lib/escape-html";
import { formatMinorUnits } from "@/lib/money";
import type { SupportedCurrency } from "@/lib/money";
import { connectToDatabase } from "@/server/db/mongoose";
import { EmailNotificationModel } from "@/server/models";
import { sendNotificationRecord } from "@/server/services/email-delivery";

type BookingMailContext = {
  id: string;
  reference: string;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  totalMinor: number;
  currency: SupportedCurrency;
  checkInTime: string;
  checkOutTime: string;
};

function guestAck(ctx: BookingMailContext) {
  const total = formatMinorUnits(ctx.totalMinor, ctx.currency);
  return {
    subject: "We received your booking request",
    html: `<p>Dear ${escapeHtml(ctx.guestName)},</p>
<p>Thank you. Your booking request <strong>${escapeHtml(ctx.reference)}</strong> is <strong>pending confirmation</strong> and is not a confirmed reservation.</p>
<p>Arrival ${escapeHtml(ctx.checkIn)} · Departure ${escapeHtml(ctx.checkOut)} · Guests ${ctx.adults + ctx.children}</p>
<p>Quoted total: ${escapeHtml(total)}. Payment is due at the property according to our booking terms.</p>`,
    text: `Dear ${ctx.guestName},\n\nRequest ${ctx.reference} is pending confirmation.\nArrival ${ctx.checkIn}, departure ${ctx.checkOut}.\nQuoted total: ${total}.`,
  };
}

function staffAlert(ctx: BookingMailContext) {
  return {
    subject: `New booking request ${ctx.reference}`,
    html: `<p><strong>New booking request</strong> ${escapeHtml(ctx.reference)}</p>
<p>${escapeHtml(ctx.guestName)} · ${escapeHtml(ctx.guestEmail)}</p>
<p>${escapeHtml(ctx.checkIn)} → ${escapeHtml(ctx.checkOut)}</p>`,
    text: `New booking request ${ctx.reference}\n${ctx.guestName} · ${ctx.guestEmail}`,
    replyTo: ctx.guestEmail,
  };
}

function guestConfirmed(ctx: BookingMailContext) {
  const total = formatMinorUnits(ctx.totalMinor, ctx.currency);
  return {
    subject: `Reservation confirmed — ${ctx.reference}`,
    html: `<p>Dear ${escapeHtml(ctx.guestName)},</p>
<p>Your stay is confirmed under reference <strong>${escapeHtml(ctx.reference)}</strong>.</p>
<p>Arrival ${escapeHtml(ctx.checkIn)} (check-in from ${escapeHtml(ctx.checkInTime)}) · Departure ${escapeHtml(ctx.checkOut)} (check-out by ${escapeHtml(ctx.checkOutTime)})</p>
<p>Total: ${escapeHtml(total)} · Pay at property</p>`,
    text: `Confirmed ${ctx.reference}\nArrival ${ctx.checkIn}, departure ${ctx.checkOut}\nTotal ${total}`,
  };
}

function guestDeclined(ctx: BookingMailContext) {
  return {
    subject: `Booking request update — ${ctx.reference}`,
    html: `<p>Dear ${escapeHtml(ctx.guestName)},</p><p>We are unable to confirm booking request <strong>${escapeHtml(ctx.reference)}</strong> for the requested dates.</p>`,
    text: `Dear ${ctx.guestName},\n\nWe are unable to confirm request ${ctx.reference}.`,
  };
}

function guestAmended(ctx: BookingMailContext) {
  const total = formatMinorUnits(ctx.totalMinor, ctx.currency);
  return {
    subject: `Reservation updated — ${ctx.reference}`,
    html: `<p>Dear ${escapeHtml(ctx.guestName)},</p><p>Your reservation <strong>${escapeHtml(ctx.reference)}</strong> was updated.</p><p>${escapeHtml(ctx.checkIn)} → ${escapeHtml(ctx.checkOut)} · Total ${escapeHtml(total)}</p>`,
    text: `Reservation ${ctx.reference} updated.`,
  };
}

function guestCancelled(ctx: BookingMailContext) {
  return {
    subject: `Reservation cancelled — ${ctx.reference}`,
    html: `<p>Dear ${escapeHtml(ctx.guestName)},</p><p>Reservation <strong>${escapeHtml(ctx.reference)}</strong> has been cancelled.</p>`,
    text: `Reservation ${ctx.reference} cancelled.`,
  };
}

function paymentAck(ctx: BookingMailContext) {
  const total = formatMinorUnits(ctx.totalMinor, ctx.currency);
  return {
    subject: `Payment acknowledgement — ${ctx.reference}`,
    html: `<p>Dear ${escapeHtml(ctx.guestName)},</p><p>We recorded a payment for reservation <strong>${escapeHtml(ctx.reference)}</strong>.</p><p>Recorded amount: ${escapeHtml(total)}</p>`,
    text: `Payment recorded for ${ctx.reference}: ${total}`,
  };
}

const TEMPLATE_BUILDERS: Record<string, (ctx: BookingMailContext) => ReturnType<typeof guestAck>> = {
  reservation_request_guest: guestAck,
  reservation_request_staff: staffAlert,
  reservation_confirmed_guest: guestConfirmed,
  reservation_declined_guest: guestDeclined,
  reservation_amended_guest: guestAmended,
  reservation_cancelled_guest: guestCancelled,
  payment_acknowledgement_guest: paymentAck,
};

export async function queueBookingNotifications(template: keyof typeof TEMPLATE_BUILDERS, ctx: BookingMailContext) {
  await connectToDatabase();
  const env = getServerEnv();
  const { getBookingSettings } = await import("@/server/services/booking-settings-service");
  const settings = await getBookingSettings();
  const staffRecipients = [...(settings.notificationRecipients ?? []), env.SMTP_USER].filter(
    (value): value is string => Boolean(value),
  );
  const recipients = template === "reservation_request_staff" ? staffRecipients : [ctx.guestEmail];
  const records = [];
  for (const recipient of recipients) {
    const record = await EmailNotificationModel.create({
      bookingId: ctx.id,
      template,
      recipient,
      idempotencyKey: `${ctx.id}:${template}:${recipient}`,
    });
    records.push(record);
  }
  if (!isEmailConfigured()) return records;
  for (const record of records) {
    await deliverBookingNotification(String(record._id), ctx);
  }
  return records;
}

export async function deliverBookingNotification(notificationId: string, ctx?: BookingMailContext) {
  await connectToDatabase();
  const record = await EmailNotificationModel.findById(notificationId);
  if (!record || !record.bookingId) return null;
  if (!ctx) {
    const { BookingModel } = await import("@/server/models/hospitality");
    const { getBookingSettings } = await import("@/server/services/booking-settings-service");
    const booking = await BookingModel.findById(record.bookingId).lean();
    const settings = await getBookingSettings();
    if (!booking) return null;
    ctx = {
      id: String(booking._id),
      reference: booking.reference,
      guestName: booking.guestName,
      guestEmail: booking.guestEmail,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      adults: booking.adults,
      children: booking.children,
      totalMinor: booking.totalMinor,
      currency: booking.currency as SupportedCurrency,
      checkInTime: settings.checkInTime,
      checkOutTime: settings.checkOutTime,
    };
  }
  const builder = TEMPLATE_BUILDERS[record.template];
  if (!builder) {
    record.deliveryStatus = "FAILED";
    record.failureMessage = "Unknown booking template.";
    await record.save();
    return record;
  }
  const payload = builder(ctx);
  return sendNotificationRecord(record, payload);
}