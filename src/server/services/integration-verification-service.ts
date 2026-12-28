import "server-only";

import { getServerEnv, isCloudinaryConfigured, isEmailConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { SiteSettingsModel } from "@/server/models";
import { sendTestEmail } from "@/server/services/email-service";
import { getCloudinaryClient } from "@/server/services/media-service";

const SETTINGS_KEY = "default";
const HEALTH_FOLDER = "lhk_health_checks";

type VerificationRecord = {
  status: "verified" | "failed" | "not_tested";
  verifiedAt: string | null;
  message: string;
};

export async function getStoredIntegrationVerifications(): Promise<{
  cloudinary: VerificationRecord;
  smtp: VerificationRecord;
}> {
  await connectToDatabase();
  const settings = await SiteSettingsModel.findOne({ key: SETTINGS_KEY }).lean();
  const health = (settings?.integrationHealth ?? {}) as {
    cloudinary?: VerificationRecord;
    smtp?: VerificationRecord;
  };
  const fallback: VerificationRecord = { status: "not_tested", verifiedAt: null, message: "" };
  return {
    cloudinary: health.cloudinary ?? { ...fallback },
    smtp: health.smtp ?? { ...fallback },
  };
}

async function saveVerification(key: "cloudinary" | "smtp", record: VerificationRecord) {
  await connectToDatabase();
  await SiteSettingsModel.findOneAndUpdate(
    { key: SETTINGS_KEY },
    { $set: { [`integrationHealth.${key}`]: record }, key: SETTINGS_KEY },
    { upsert: true },
  );
}

export async function verifyCloudinaryLiveUpload() {
  if (!isCloudinaryConfigured()) {
    const record: VerificationRecord = {
      status: "failed",
      verifiedAt: new Date().toISOString(),
      message: "Cloudinary is not configured.",
    };
    await saveVerification("cloudinary", record);
    return record;
  }
  const client = getCloudinaryClient();
  const stamp = Date.now();
  const dataUri =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  try {
    const upload = await client.uploader.upload(dataUri, {
      folder: HEALTH_FOLDER,
      public_id: `phase06_${stamp}`,
      resource_type: "image",
      overwrite: true,
    });
    if (!upload.public_id || !upload.secure_url) {
      throw new Error("Upload response missing metadata.");
    }
    await client.uploader.destroy(upload.public_id, { resource_type: "image" });
    const record: VerificationRecord = {
      status: "verified",
      verifiedAt: new Date().toISOString(),
      message: `Upload verified (${upload.format}, ${upload.bytes ?? 0} bytes) and temporary asset removed.`,
    };
    await saveVerification("cloudinary", record);
    return record;
  } catch (error) {
    const record: VerificationRecord = {
      status: "failed",
      verifiedAt: new Date().toISOString(),
      message: error instanceof Error ? error.message.slice(0, 300) : "Cloudinary verification failed.",
    };
    await saveVerification("cloudinary", record);
    return record;
  }
}

export async function verifySmtpLiveDelivery(recipient: string) {
  if (!isEmailConfigured()) {
    const record: VerificationRecord = {
      status: "failed",
      verifiedAt: new Date().toISOString(),
      message: "SMTP is not configured.",
    };
    await saveVerification("smtp", record);
    return record;
  }
  const env = getServerEnv();
  const safeRecipient = recipient.trim().toLowerCase();
  if (!safeRecipient) {
    throw new Error("Recipient email is required.");
  }
  try {
    await sendTestEmail(safeRecipient);
    const record: VerificationRecord = {
      status: "verified",
      verifiedAt: new Date().toISOString(),
      message: `Test message accepted by SMTP for ${safeRecipient} from ${env.EMAIL_FROM ?? "configured sender"}.`,
    };
    await saveVerification("smtp", record);
    return record;
  } catch (error) {
    const record: VerificationRecord = {
      status: "failed",
      verifiedAt: new Date().toISOString(),
      message: error instanceof Error ? error.message.slice(0, 300) : "SMTP verification failed.",
    };
    await saveVerification("smtp", record);
    return record;
  }
}