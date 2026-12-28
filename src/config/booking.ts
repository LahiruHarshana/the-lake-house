import "server-only";

import { isBookingEngineDeploymentEnabled, isDatabaseConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { BookingSettingsModel } from "@/server/models/hospitality";

export async function getBookingSettingsDocument() {
  if (!isDatabaseConfigured()) return null;
  await connectToDatabase();
  return BookingSettingsModel.findOne({ key: "default" }).lean();
}

/** Live public booking requires deployment flag plus operational booking settings. */
export async function isPublicBookingEngineActive() {
  if (!isBookingEngineDeploymentEnabled()) return false;
  const settings = await getBookingSettingsDocument();
  return Boolean(settings?.engineOperational);
}