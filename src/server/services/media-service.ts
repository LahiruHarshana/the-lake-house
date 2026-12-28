import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { getServerEnv, isCloudinaryConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { MediaAssetModel } from "@/server/models";

import { MEDIA_FOLDERS, type MediaFolder } from "@/config/media-folders";

export { MEDIA_FOLDERS, type MediaFolder };

export class CloudinaryConfigError extends Error {
  constructor() {
    super("Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.");
    this.name = "CloudinaryConfigError";
  }
}

export function getCloudinaryClient() {
  if (!isCloudinaryConfigured()) throw new CloudinaryConfigError();
  const env = getServerEnv();
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export function createSignedUpload(folder: MediaFolder) {
  const api = getCloudinaryClient();
  const env = getServerEnv();
  const timestamp = Math.round(Date.now() / 1000);
  const params = {
    timestamp,
    folder: `lake-house-koggala/${folder}`,
    allowed_formats: folder === "videos" ? "mp4,webm" : "jpg,jpeg,png,webp,avif",
  };
  const signature = api.utils.api_sign_request(params, env.CLOUDINARY_API_SECRET!);
  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME!,
    apiKey: env.CLOUDINARY_API_KEY!,
    timestamp,
    folder: params.folder,
    allowedFormats: params.allowed_formats,
    signature,
  };
}

export async function assertMediaCanBeDeleted(publicId: string) {
  if (!isCloudinaryConfigured()) throw new CloudinaryConfigError();
  await connectToDatabase();
  const asset = await MediaAssetModel.findOne({ publicId });
  if (asset && asset.usageReferences.length > 0) {
    throw new Error("This asset is still used by website content and cannot be deleted.");
  }
  return asset;
}

export function cloudinaryStatus() {
  return { status: isCloudinaryConfigured() ? ("configured" as const) : ("unconfigured" as const) };
}
