import "server-only";

import { isEmailConfigured } from "@/config/env";
import { isE2eEmailMockEnabled } from "@/lib/test-runtime";
import { deliverMail } from "@/server/services/email-service";

type Payload = {
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

type PersistedNotification = {
  recipient: string;
  deliveryStatus: string;
  attemptCount: number;
  lastAttemptAt: Date | null;
  sentAt: Date | null;
  failureMessage: string;
  save: () => Promise<unknown>;
};

export async function sendNotificationRecord(record: PersistedNotification, payload: Payload) {
  if (record.deliveryStatus === "SENT") return record;
  if (isE2eEmailMockEnabled()) {
    record.deliveryStatus = "SENT";
    record.sentAt = new Date();
    record.failureMessage = "";
    record.attemptCount += 1;
    record.lastAttemptAt = new Date();
    await record.save();
    return record;
  }
  if (!isEmailConfigured()) {
    record.deliveryStatus = "FAILED";
    record.failureMessage = "SMTP is not configured.";
    await record.save();
    return record;
  }
  record.deliveryStatus = "SENDING";
  record.attemptCount += 1;
  record.lastAttemptAt = new Date();
  await record.save();
  try {
    await deliverMail({ ...payload, to: record.recipient, replyTo: payload.replyTo });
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