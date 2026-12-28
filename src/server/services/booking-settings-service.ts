import "server-only";

import { connectToDatabase } from "@/server/db/mongoose";
import { BookingSettingsModel } from "@/server/models/hospitality";
import type { Permission } from "@/server/permissions/matrix";

export const DEFAULT_BOOKING_SETTINGS = {
  key: "default",
  engineOperational: false,
  bookingMode: "INDIVIDUAL_ROOM",
  confirmationMode: "MANUAL",
  paymentMethod: "PAY_AT_PROPERTY",
  currency: "LKR",
  timezone: "Asia/Colombo",
  checkInTime: "14:00",
  checkOutTime: "11:00",
  minimumStayNights: 1,
  maximumStayNights: null as number | null,
  guestInstructions: "",
  notificationRecipients: [] as string[],
  cancellationPolicyRef: "",
};

export async function ensureBookingSettings() {
  await connectToDatabase();
  const existing = await BookingSettingsModel.findOne({ key: "default" });
  if (existing) return existing.toObject();
  const created = await BookingSettingsModel.create(DEFAULT_BOOKING_SETTINGS);
  return created.toObject();
}

export async function getBookingSettings() {
  return ensureBookingSettings();
}

export async function updateBookingSettings(patch: Partial<typeof DEFAULT_BOOKING_SETTINGS>) {
  await connectToDatabase();
  const updated = await BookingSettingsModel.findOneAndUpdate(
    { key: "default" },
  { $set: patch },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).lean();
  return updated;
}

export const bookingSettingsPermission: Permission = "settings.write";