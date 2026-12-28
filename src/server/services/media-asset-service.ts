import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { getServerEnv, isCloudinaryConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { MediaAssetModel } from "@/server/models";
import { assertMediaDeletable } from "@/server/services/media-reference-service";
import { CloudinaryConfigError, type MediaFolder } from "@/server/services/media-service";

function client() {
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

export async function listMediaAssets(query: {
  q?: string;
  folder?: string;
  category?: string;
  page: number;
  limit: number;
}) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { uploadStatus: { $ne: "FAILED" } };
  if (query.category) filter.category = query.category;
  if (query.folder) filter.folder = query.folder;
  if (query.q) filter.$text = { $search: query.q };
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    MediaAssetModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
    MediaAssetModel.countDocuments(filter),
  ]);
  return {
    items: items.map(serializeMedia),
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function registerUploadedMedia(input: {
  publicId: string;
  folder: MediaFolder;
  originalFilename?: string;
  alt?: string;
  caption?: string;
  category?: string;
  uploadedBy: string;
}) {
  const verified = await verifyCloudinaryAsset(input.publicId);
  const expectedPrefix = `lake-house-koggala/${input.folder}`;
  if (!verified.public_id.startsWith(expectedPrefix)) {
    throw new Error("Upload folder does not match the signed request.");
  }
  if (verified.resource_type === "raw") {
    throw new Error("Unsupported media type.");
  }
  const format = verified.format ?? "";
  if (format.toLowerCase() === "svg") {
    throw new Error("SVG uploads are not allowed.");
  }
  await connectToDatabase();
  const existing = await MediaAssetModel.findOne({ publicId: verified.public_id });
  if (existing) return serializeMedia(existing.toObject());
  const created = await MediaAssetModel.create({
    publicId: verified.public_id,
    cloudinaryAssetId: verified.asset_id ?? "",
    secureUrl: verified.secure_url,
    resourceType: verified.resource_type,
    format,
    width: verified.width ?? null,
    height: verified.height ?? null,
    bytes: verified.bytes ?? null,
    duration: verified.duration ?? null,
    alt: input.alt ?? "",
    caption: input.caption ?? "",
    category: input.category ?? input.folder,
    folder: verified.folder ?? expectedPrefix,
    originalFilename: input.originalFilename ?? verified.original_filename ?? "",
    uploadedBy: input.uploadedBy,
    uploadStatus: "VERIFIED",
  });
  return serializeMedia(created.toObject());
}

export async function updateMediaMetadata(
  id: string,
  input: { alt?: string; caption?: string; category?: string },
) {
  await connectToDatabase();
  const asset = await MediaAssetModel.findByIdAndUpdate(id, input, { new: true });
  if (!asset) return null;
  return serializeMedia(asset.toObject());
}

export async function deleteMediaAsset(id: string) {
  await connectToDatabase();
  const asset = await assertMediaDeletable(id);
  if (!asset) return null;
  if (isCloudinaryConfigured()) {
    const api = client();
    await api.uploader.destroy(asset.publicId, { resource_type: asset.resourceType });
  }
  await MediaAssetModel.deleteOne({ _id: id });
  return { id };
}

export async function getMediaAsset(id: string) {
  await connectToDatabase();
  const asset = await MediaAssetModel.findById(id).lean();
  return asset ? serializeMedia(asset) : null;
}

async function verifyCloudinaryAsset(publicId: string) {
  const api = client();
  const result = await api.api.resource(publicId, { colors: false, faces: false, quality_analysis: false });
  return result as {
    public_id: string;
    secure_url: string;
    resource_type: "image" | "video" | "raw";
    format?: string;
    width?: number;
    height?: number;
    bytes?: number;
    duration?: number;
    folder?: string;
    original_filename?: string;
    asset_id?: string;
  };
}

function serializeMedia(item: {
  _id: unknown;
  publicId: string;
  secureUrl: string;
  resourceType: string;
  format?: string;
  width?: number | null;
  height?: number | null;
  bytes?: number | null;
  duration?: number | null;
  alt?: string;
  caption?: string;
  category?: string;
  folder?: string;
  originalFilename?: string;
  usageReferences?: string[];
  createdAt?: Date;
}) {
  return {
    id: String(item._id),
    publicId: item.publicId,
    secureUrl: item.secureUrl,
    resourceType: item.resourceType,
    format: item.format ?? "",
    width: item.width ?? null,
    height: item.height ?? null,
    bytes: item.bytes ?? null,
    duration: item.duration ?? null,
    alt: item.alt ?? "",
    caption: item.caption ?? "",
    category: item.category ?? "",
    folder: item.folder ?? "",
    originalFilename: item.originalFilename ?? "",
    usageReferences: item.usageReferences ?? [],
    createdAt: item.createdAt,
  };
}