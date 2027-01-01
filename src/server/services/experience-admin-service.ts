import "server-only";
import mongoose from "mongoose";
import { slugify } from "@/lib/slug";
import { connectToDatabase } from "@/server/db/mongoose";
import { ExperienceModel } from "@/server/models";
import {
  addMediaReference,
  experienceCoverRef,
  removeMediaReference,
} from "@/server/services/media-reference-service";
import { revalidatePublicContent } from "@/server/services/public-content-service";

export async function listExperiencesAdmin() {
  await connectToDatabase();
  const rows = await ExperienceModel.find({ publicationStatus: { $ne: "ARCHIVED" } })
    .sort({ sortOrder: 1, title: 1 })
    .lean();
  return rows.map(serializeExperience);
}

export async function getExperience(id: string) {
  await connectToDatabase();
  const row = await ExperienceModel.findById(id).lean();
  return row ? serializeExperience(row) : null;
}

export async function createExperience(input: ExperienceInput) {
  await connectToDatabase();
  const slug = slugify(input.slug || input.title);
  if (await ExperienceModel.findOne({ slug })) throw new Error("duplicate key slug");
  const created = await ExperienceModel.create({
    ...input,
    slug,
    coverImageId: input.coverImageId ? new mongoose.Types.ObjectId(input.coverImageId) : null,
    publicationStatus: input.publicationStatus ?? "DRAFT",
  });
  if (input.coverImageId) await addMediaReference(input.coverImageId, experienceCoverRef(String(created._id)));
  if (created.publicationStatus === "PUBLISHED") {
    revalidatePublicContent("experiences");
    revalidatePublicContent("home");
  }
  return serializeExperience(created.toObject());
}

export async function updateExperience(id: string, input: Partial<ExperienceInput>) {
  await connectToDatabase();
  const existing = await ExperienceModel.findById(id);
  if (!existing) return null;
  const prevCover = existing.coverImageId ? String(existing.coverImageId) : null;
  if (input.coverImageId !== undefined) {
    existing.coverImageId = input.coverImageId
      ? new mongoose.Types.ObjectId(input.coverImageId)
      : null;
  }
  const rest = { ...input };
  delete rest.coverImageId;
  Object.assign(existing, rest);
  if (input.providerType !== undefined && input.providedByProperty === undefined) {
    existing.providedByProperty = input.providerType === "PROPERTY_OPERATED";
  }
  if (input.slug) existing.slug = slugify(input.slug);
  await existing.save();
  if (input.coverImageId && String(input.coverImageId) !== prevCover) {
    if (prevCover) await removeMediaReference(prevCover, experienceCoverRef(id));
    await addMediaReference(String(input.coverImageId), experienceCoverRef(id));
  }
  revalidatePublicContent("experiences");
  revalidatePublicContent("home");
  return serializeExperience(existing.toObject());
}

export async function deleteExperience(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) return false;
  const existing = await ExperienceModel.findByIdAndDelete(id);
  if (!existing) return false;
  if (existing.coverImageId) {
    await removeMediaReference(String(existing.coverImageId), experienceCoverRef(id));
  }
  revalidatePublicContent("experiences");
  revalidatePublicContent("home");
  return true;
}

export async function listPublishedExperiencesState() {
  await connectToDatabase();
  const totalCount = await ExperienceModel.countDocuments({ publicationStatus: { $ne: "ARCHIVED" } });
  const rows = await ExperienceModel.find({ publicationStatus: "PUBLISHED" })
    .populate("coverImageId")
    .sort({ sortOrder: 1 })
    .lean();
  const items = rows.map((row) => {
    const cover = row.coverImageId as { secureUrl?: string; alt?: string; altText?: string; caption?: string } | null;
    const descriptionText = row.description?.trim() || row.summary?.trim() || "";
    return {
      title: row.title,
      slug: row.slug,
      text: descriptionText,
      summary: row.summary ?? "",
      description: descriptionText,
      providerType: row.providerType,
      providedByProperty: row.providedByProperty,
      locationDescription: row.locationDescription ?? "",
      externalUrl: row.externalUrl ?? "",
      image: cover?.secureUrl
        ? { src: cover.secureUrl, alt: cover.alt?.trim() || cover.altText?.trim() || cover.caption?.trim() || row.title }
        : null,
    };
  });
  return { totalCount, items };
}

export async function listPublishedExperiences() {
  const { items } = await listPublishedExperiencesState();
  return items;
}

type ExperienceInput = {
  title: string;
  slug?: string;
  summary?: string;
  description?: string;
  category?: string;
  locationDescription?: string;
  providerType?: "PROPERTY_OPERATED" | "NEARBY_ATTRACTION" | "EXTERNAL_PROVIDER";
  providedByProperty?: boolean;
  externalUrl?: string;
  featured?: boolean;
  sortOrder?: number;
  publicationStatus?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  coverImageId?: string | null;
  seoTitle?: string;
  seoDescription?: string;
};

function serializeExperience(row: {
  _id: unknown;
  title: string;
  slug: string;
  summary?: string;
  description?: string;
  category?: string;
  locationDescription?: string;
  providerType?: string;
  providedByProperty?: boolean;
  externalUrl?: string;
  featured?: boolean;
  sortOrder?: number;
  publicationStatus: string;
  coverImageId?: unknown;
  seoTitle?: string;
  seoDescription?: string;
}) {
  return {
    id: String(row._id),
    title: row.title,
    slug: row.slug,
    summary: row.summary ?? "",
    description: row.description ?? "",
    category: row.category ?? "",
    locationDescription: row.locationDescription ?? "",
    providerType: row.providerType ?? "NEARBY_ATTRACTION",
    providedByProperty: Boolean(row.providedByProperty),
    externalUrl: row.externalUrl ?? "",
    featured: Boolean(row.featured),
    sortOrder: row.sortOrder ?? 0,
    publicationStatus: row.publicationStatus,
    coverImageId: row.coverImageId ? String(row.coverImageId) : null,
    seoTitle: row.seoTitle ?? "",
    seoDescription: row.seoDescription ?? "",
  };
}