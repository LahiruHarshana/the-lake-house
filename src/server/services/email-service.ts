import "server-only";
import nodemailer from "nodemailer";
import type Transporter from "nodemailer/lib/mailer";
import { getServerEnv, isEmailConfigured } from "@/config/env";
import { escapeHtml } from "@/lib/escape-html";
import { connectToDatabase } from "@/server/db/mongoose";
import { EmailNotificationModel } from "@/server/models";

type MailPayload = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

let testTransport: Transporter | null = null;

export function setEmailTestTransport(transport: Transporter | null) {
  testTransport = transport;
}

export function emailStatus() {
  const env = getServerEnv();
  return {
    configured: isEmailConfigured(),
    host: env.SMTP_HOST ?? "",
    port: env.SMTP_PORT ?? "",
    from: env.EMAIL_FROM ?? "",
    userConfigured: Boolean(env.SMTP_USER),
  };
}

function createTransport() {
  if (testTransport) return testTransport;
  if (!isEmailConfigured()) throw new Error("SMTP is not configured.");
  const env = getServerEnv();
  const port = Number(env.SMTP_PORT);
  const secure = port === 465;
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure,
    auth: env.SMTP_USER && env.SMTP_PASSWORD ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    tls: { rejectUnauthorized: true },
  });
}

export async function queueEnquiryNotifications(enquiry: {
  id: string;
  reference: string;
  type: "GENERAL" | "BOOKING_REQUEST";
  name: string;
  email: string;
  phone?: string;
  message: string;
  checkIn?: string | null;
  checkOut?: string | null;
  guests?: number | null;
  roomPreference?: string;
}) {
  await connectToDatabase();
  const env = getServerEnv();
  const propertyRecipient = env.SMTP_USER ?? env.EMAIL_FROM ?? "";
  const records = [];
  if (propertyRecipient) {
    records.push(
      await EmailNotificationModel.create({
        enquiryId: enquiry.id,
        template: enquiry.type === "BOOKING_REQUEST" ? "booking_staff" : "contact_staff",
        recipient: propertyRecipient,
        idempotencyKey: `${enquiry.id}:staff`,
      }),
    );
  }
  records.push(
    await EmailNotificationModel.create({
      enquiryId: enquiry.id,
      template: enquiry.type === "BOOKING_REQUEST" ? "booking_guest" : "contact_guest",
      recipient: enquiry.email,
      idempotencyKey: `${enquiry.id}:guest`,
    }),
  );
  for (const record of records) {
    await sendNotification(record._id.toString(), enquiry);
  }
}

export async function sendTestEmail(to: string) {
  return deliver({
    to,
    subject: "The Lake House Koggala — SMTP test",
    html: "<p>This is a protected SMTP test from the administration panel.</p>",
    text: "This is a protected SMTP test from the administration panel.",
  });
}

export async function retryNotification(id: string) {
  await connectToDatabase();
  const record = await EmailNotificationModel.findById(id);
  if (!record) return null;
  return sendNotification(id);
}

async function sendNotification(
  notificationId: string,
  enquiry?: {
    reference: string;
    type: "GENERAL" | "BOOKING_REQUEST";
    name: string;
    email: string;
    phone?: string;
    message: string;
    checkIn?: string | null;
    checkOut?: string | null;
    guests?: number | null;
    roomPreference?: string;
  },
) {
  await connectToDatabase();
  const record = await EmailNotificationModel.findById(notificationId);
  if (!record) return null;
  if (record.deliveryStatus === "SENT") return record;
  if (!isEmailConfigured()) {
    record.deliveryStatus = "FAILED";
    record.failureMessage = "SMTP is not configured.";
    await record.save();
    return record;
  }
  if (!enquiry && record.enquiryId) {
    const { EnquiryModel } = await import("@/server/models");
    const doc = await EnquiryModel.findById(record.enquiryId).lean();
    if (!doc) {
      record.deliveryStatus = "FAILED";
      record.failureMessage = "Enquiry not found.";
      await record.save();
      return record;
    }
    enquiry = {
      reference: doc.reference ?? String(doc._id),
      type: doc.type,
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      message: doc.message,
      checkIn: doc.checkIn,
      checkOut: doc.checkOut,
      guests: doc.guests,
      roomPreference: doc.roomPreference,
    };
  }
  const payload = buildTemplate(record.template, enquiry ?? {
    reference: "N/A",
    type: "GENERAL",
    name: "Guest",
    email: record.recipient,
    message: "",
  });
  record.deliveryStatus = "SENDING";
  record.attemptCount += 1;
  record.lastAttemptAt = new Date();
  await record.save();
  try {
    await deliver({ ...payload, to: record.recipient, replyTo: enquiry?.email });
    record.deliveryStatus = "SENT";
    record.sentAt = new Date();
    record.failureMessage = "";
    await record.save();
  } catch (error) {
    record.deliveryStatus = "FAILED";
    record.failureMessage = error instanceof Error ? error.message.slice(0, 500) : "Delivery failed.";
    await record.save();
  }
  return record;
}

function buildTemplate(
  template: string,
  enquiry: {
    reference: string;
    type: "GENERAL" | "BOOKING_REQUEST";
    name: string;
    email: string;
    phone?: string;
    message: string;
    checkIn?: string | null;
    checkOut?: string | null;
    guests?: number | null;
    roomPreference?: string;
  },
): Omit<MailPayload, "to"> {
  const safeName = escapeHtml(enquiry.name);
  const safeMessage = escapeHtml(enquiry.message);
  if (template === "booking_staff") {
    return {
      subject: `Booking request ${enquiry.reference}`,
      html: `<p><strong>Booking request</strong> ${escapeHtml(enquiry.reference)}</p>
<p>${safeName} · ${escapeHtml(enquiry.email)}${enquiry.phone ? ` · ${escapeHtml(enquiry.phone)}` : ""}</p>
<p>Arrival ${escapeHtml(enquiry.checkIn ?? "n/a")} · Departure ${escapeHtml(enquiry.checkOut ?? "n/a")} · Guests ${enquiry.guests ?? "n/a"}</p>
<p>${safeMessage}</p>`,
      text: `Booking request ${enquiry.reference}\n${enquiry.name}\n${enquiry.message}`,
      replyTo: enquiry.email,
    };
  }
  if (template === "booking_guest") {
    return {
      subject: "We received your booking request",
      html: `<p>Dear ${safeName},</p><p>Thank you. Your booking request ${escapeHtml(enquiry.reference)} is pending review and is <strong>not a confirmed reservation</strong>.</p>`,
      text: `Dear ${enquiry.name},\n\nYour booking request ${enquiry.reference} is pending review and is not a confirmed reservation.`,
    };
  }
  if (template === "contact_staff") {
    return {
      subject: `Website enquiry ${enquiry.reference}`,
      html: `<p><strong>Enquiry</strong> ${escapeHtml(enquiry.reference)}</p><p>${safeName} · ${escapeHtml(enquiry.email)}</p><p>${safeMessage}</p>`,
      text: `Enquiry ${enquiry.reference}\n${enquiry.name}\n${enquiry.message}`,
      replyTo: enquiry.email,
    };
  }
  return {
    subject: "We received your message",
    html: `<p>Dear ${safeName},</p><p>Thank you. We received your enquiry and will respond soon.</p>`,
    text: `Dear ${enquiry.name},\n\nWe received your enquiry and will respond soon.`,
  };
}

export async function deliverMail(payload: MailPayload) {
  const env = getServerEnv();
  const transport = createTransport();
  await transport.sendMail({
    from: env.EMAIL_FROM,
    to: payload.to,
    subject: payload.subject,
    html: payload.html,
    text: payload.text,
    replyTo: payload.replyTo,
  });
}

async function deliver(payload: MailPayload) {
  return deliverMail(payload);
}