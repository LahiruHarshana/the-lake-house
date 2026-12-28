import "server-only";
import { connectToDatabase } from "@/server/db/mongoose";
import { EmailNotificationModel } from "@/server/models";
import { retryNotification } from "@/server/services/email-service";

const MAX_RETRIES = 5;

export async function listEmailNotifications(query: {
  status?: string;
  page: number;
  limit: number;
}) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (query.status) filter.deliveryStatus = query.status;
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    EmailNotificationModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
    EmailNotificationModel.countDocuments(filter),
  ]);
  return {
    items: items.map((row) => ({
      id: String(row._id),
      enquiryId: row.enquiryId ? String(row.enquiryId) : null,
      template: row.template,
      recipient: row.recipient,
      deliveryStatus: row.deliveryStatus,
      attemptCount: row.attemptCount ?? 0,
      lastAttemptAt: row.lastAttemptAt,
      sentAt: row.sentAt,
      failureMessage: row.failureMessage ?? "",
      createdAt: row.createdAt,
    })),
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function claimNotificationForRetry(id: string) {
  await connectToDatabase();
  const claimed = await EmailNotificationModel.findOneAndUpdate(
    {
      _id: id,
      deliveryStatus: { $in: ["FAILED", "PENDING"] },
      attemptCount: { $lt: MAX_RETRIES },
    },
    { deliveryStatus: "SENDING", $inc: { attemptCount: 1 }, lastAttemptAt: new Date() },
    { new: true },
  );
  return claimed;
}

export async function retryEmailNotification(id: string) {
  await connectToDatabase();
  const existing = await EmailNotificationModel.findById(id).lean();
  if (!existing) return null;
  if (existing.deliveryStatus === "SENT") return existing;
  if ((existing.attemptCount ?? 0) >= MAX_RETRIES) {
    throw new Error("Retry limit reached for this notification.");
  }
  const claimed = await claimNotificationForRetry(id);
  if (!claimed) throw new Error("Notification is already being processed.");
  return retryNotification(id);
}