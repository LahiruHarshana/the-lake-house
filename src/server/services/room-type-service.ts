import "server-only";
import mongoose from "mongoose";
import { slugify } from "@/lib/slug";
import type { RoomTypeInput } from "@/features/rooms/schema";
import { connectToDatabase } from "@/server/db/mongoose";
import { MediaAssetModel, RoomModel, RoomTypeModel } from "@/server/models";
import { syncRoomTypeMediaReferences } from "@/server/services/media-reference-service";
import {
  cloneMarketing,
  computeHasUnpublishedChanges,
  galleryItemsToImageIds,
  legacyMarketingFromDoc,
  marketingFromInput,
  migrateLegacyRoomDocument,
  publishedMarketingFromDoc,
  type RoomMarketingContent,
} from "@/server/services/room-type-content";
import { revalidateTag } from "next/cache";
import { PUBLIC_CONTENT_TAG } from "@/server/services/public-content-service";

export async function listRoomTypes(query: {
  q?: string;
  status?: string;
  featured?: boolean;
  page: number;
  limit: number;
}) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (query.status) filter.publicationStatus = query.status;
  else filter.publicationStatus = { $ne: "ARCHIVED" };
  if (query.featured !== undefined) filter.featured = query.featured;
  if (query.q) {
    filter.$or = [
      { "draft.name": { $regex: query.q, $options: "i" } },
      { name: { $regex: query.q, $options: "i" } },
      { slug: { $regex: query.q, $options: "i" } },
    ];
  }
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    RoomTypeModel.find(filter).sort({ sortOrder: 1, updatedAt: -1 }).skip(skip).limit(query.limit).populate("draft.coverImageId").populate("coverImageId").lean(),
    RoomTypeModel.countDocuments(filter),
  ]);
  const roomTypeIds = items.map((item) => item._id);
  const unitCounts = await RoomModel.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
    { $match: { roomTypeId: { $in: roomTypeIds }, archivedAt: null } },
    { $group: { _id: "$roomTypeId", count: { $sum: 1 } } },
  ]);
  const units = new Map(unitCounts.map((row) => [String(row._id), row.count]));
  return {
    items: items.map((item) => serializeRoomTypeList(item, units.get(String(item._id)) ?? 0)),
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function getRoomTypeById(id: string) {
  await connectToDatabase();
  const item = await RoomTypeModel.findById(id).lean();
  if (!item) return null;
  await ensurePersistedShape(id, item);
  const units = await RoomModel.countDocuments({ roomTypeId: item._id, archivedAt: null });
  return serializeRoomTypeFull(item, units);
}

export async function getRoomTypeDraftBySlug(slug: string) {
  await connectToDatabase();
  const item = await RoomTypeModel.findOne({ slug }).lean();
  if (!item) return null;
  const draft = legacyMarketingFromDoc(item);
  return { slug: item.slug, publicationStatus: item.publicationStatus, ...draft };
}

export async function createRoomType(input: RoomTypeInput, actorId: string) {
  await connectToDatabase();
  const slug = input.slug ?? slugify(input.name);
  const duplicate = await RoomTypeModel.findOne({ slug });
  if (duplicate) throw new Error("duplicate key slug");
  const draft = marketingFromInput(input);
  const created = await RoomTypeModel.create({
    slug,
    publicationStatus: "DRAFT",
    draft: mapMarketingToDb(draft),
    ...flatLegacyFromMarketing(draft),
    createdBy: actorId,
    updatedBy: actorId,
    hasUnpublishedChanges: false,
  });
  await syncRoomTypeMediaReferences(String(created._id), null, mediaPayload(draft));
  return serializeRoomTypeFull(created.toObject(), 0);
}

export async function updateRoomType(id: string, input: RoomTypeInput, actorId: string) {
  await connectToDatabase();
  const existing = await RoomTypeModel.findById(id);
  if (!existing) return null;
  if (input.revision && input.revision !== existing.revision) {
    throw new Error("stale revision version");
  }
  if (input.slug && input.slug !== existing.slug) {
    const duplicate = await RoomTypeModel.findOne({ slug: input.slug, _id: { $ne: id } });
    if (duplicate) throw new Error("duplicate key slug");
    existing.slug = input.slug;
  }
  const beforeDraft = legacyMarketingFromDoc(existing.toObject());
  const nextDraft = marketingFromInput(input, beforeDraft);
  existing.draft = mapMarketingToDb(nextDraft);
  Object.assign(existing, flatLegacyFromMarketing(nextDraft));
  const published = existing.published ? marketingFromDb(existing.published) : publishedMarketingFromDoc(existing.toObject());
  existing.hasUnpublishedChanges =
    existing.publicationStatus === "PUBLISHED" && published
      ? computeHasUnpublishedChanges(nextDraft, published)
      : false;
  existing.updatedBy = new mongoose.Types.ObjectId(actorId);
  existing.revision = (existing.revision ?? 1) + 1;
  await existing.save();
  await syncRoomTypeMediaReferences(id, mediaPayload(beforeDraft), mediaPayload(nextDraft));
  const units = await RoomModel.countDocuments({ roomTypeId: existing._id, archivedAt: null });
  return serializeRoomTypeFull(existing.toObject(), units);
}

export async function publishRoomType(id: string, actorId: string) {
  await connectToDatabase();
  const existing = await RoomTypeModel.findById(id);
  if (!existing) return null;
  const draft = legacyMarketingFromDoc(existing.toObject());
  if (!draft.name.trim()) throw new Error("Room name is required before publishing.");
  const beforePublished = existing.published ? mediaPayload(marketingFromDb(existing.published)) : mediaPayload(publishedMarketingFromDoc(existing.toObject()) ?? draft);
  const published = cloneMarketing(draft);
  existing.published = mapMarketingToDb(published);
  existing.publicationStatus = "PUBLISHED";
  existing.hasUnpublishedChanges = false;
  existing.publishedAt = existing.publishedAt ?? new Date();
  existing.updatedBy = new mongoose.Types.ObjectId(actorId);
  existing.revision = (existing.revision ?? 1) + 1;
  Object.assign(existing, flatLegacyFromMarketing(published));
  await existing.save();
  await syncRoomTypeMediaReferences(id, beforePublished, mediaPayload(published));
  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  const units = await RoomModel.countDocuments({ roomTypeId: existing._id, archivedAt: null });
  return serializeRoomTypeFull(existing.toObject(), units);
}

export async function setRoomTypeStatus(id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED", actorId: string) {
  if (status === "PUBLISHED") return publishRoomType(id, actorId);
  await connectToDatabase();
  const existing = await RoomTypeModel.findById(id);
  if (!existing) return null;
  existing.publicationStatus = status;
  existing.updatedBy = new mongoose.Types.ObjectId(actorId);
  existing.revision = (existing.revision ?? 1) + 1;
  await existing.save();
  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  const units = await RoomModel.countDocuments({ roomTypeId: existing._id, archivedAt: null });
  return serializeRoomTypeFull(existing.toObject(), units);
}

export async function getRoomTypeCoverUrl(coverImageId: unknown) {
  if (!coverImageId) return null;
  const asset = await MediaAssetModel.findById(coverImageId).lean();
  return asset?.secureUrl ?? null;
}

async function ensurePersistedShape(id: string, item: Record<string, unknown>) {
  const { draft, published } = migrateLegacyRoomDocument(item as Parameters<typeof migrateLegacyRoomDocument>[0]);
  if (!item.draft) {
    await RoomTypeModel.updateOne(
      { _id: id },
      {
        $set: {
          draft: mapMarketingToDb(draft),
          published: published ? mapMarketingToDb(published) : item.published ?? null,
          hasUnpublishedChanges: computeHasUnpublishedChanges(draft, published),
        },
      },
    );
  }
}

function mediaPayload(content: RoomMarketingContent) {
  return {
    coverImageId: content.coverImageId,
    galleryImageIds: galleryItemsToImageIds(content.galleryItems),
    videoId: content.videoId,
    seoImageId: content.seoImageId,
  };
}

function marketingFromDb(value: unknown): RoomMarketingContent {
  return legacyMarketingFromDoc({ draft: value as RoomMarketingContent } as Parameters<typeof legacyMarketingFromDoc>[0]);
}

function mapMarketingToDb(content: RoomMarketingContent) {
  return {
    ...content,
    amenityIds: content.amenityIds.map((id) => new mongoose.Types.ObjectId(id)),
    coverImageId: content.coverImageId ? new mongoose.Types.ObjectId(content.coverImageId) : null,
    galleryImageIds: galleryItemsToImageIds(content.galleryItems).map((id) => new mongoose.Types.ObjectId(id)),
    galleryItems: content.galleryItems.map((item, index) => ({
      mediaId: new mongoose.Types.ObjectId(item.mediaId),
      caption: item.caption ?? "",
      alt: item.alt ?? "",
      sortOrder: item.sortOrder ?? index,
    })),
    videoId: content.videoId ? new mongoose.Types.ObjectId(content.videoId) : null,
    seoImageId: content.seoImageId ? new mongoose.Types.ObjectId(content.seoImageId) : null,
  };
}

function flatLegacyFromMarketing(content: RoomMarketingContent) {
  return {
    name: content.name,
    shortDescription: content.shortDescription,
    description: content.description,
    maxGuests: content.maxGuests,
    maxAdults: content.maxAdults,
    maxChildren: content.maxChildren,
    bedroomCount: content.bedroomCount,
    bedConfigurations: content.bedConfigurations,
    bathroom: content.bathroom,
    bathroomCount: content.bathroomCount,
    size: content.size,
    sizeUnit: content.sizeUnit,
    viewType: content.viewType,
    features: content.features,
    amenityIds: content.amenityIds.map((id) => new mongoose.Types.ObjectId(id)),
    coverImageId: content.coverImageId ? new mongoose.Types.ObjectId(content.coverImageId) : null,
    galleryImageIds: galleryItemsToImageIds(content.galleryItems).map((id) => new mongoose.Types.ObjectId(id)),
    videoId: content.videoId ? new mongoose.Types.ObjectId(content.videoId) : null,
    baseRate: content.baseRate,
    priceVisible: content.priceVisible,
    featured: content.featured,
    seoTitle: content.seoTitle,
    seoDescription: content.seoDescription,
    seoImageId: content.seoImageId ? new mongoose.Types.ObjectId(content.seoImageId) : null,
    sortOrder: content.sortOrder,
  };
}

type RoomLean = {
  _id: unknown;
  slug: string;
  publicationStatus: string;
  hasUnpublishedChanges?: boolean;
  revision?: number;
  updatedAt?: Date;
  draft?: Record<string, unknown>;
  published?: Record<string, unknown>;
} & Record<string, unknown>;

function serializeRoomTypeList(item: RoomLean, physicalUnits: number) {
  const marketing = legacyMarketingFromDoc(item);
  const coverSource = item.draft?.coverImageId ?? item.coverImageId;
  const coverPopulated =
    coverSource && typeof coverSource === "object" && "secureUrl" in coverSource
      ? String((coverSource as { secureUrl?: string }).secureUrl ?? "")
      : null;
  return {
    id: String(item._id),
    name: marketing.name,
    slug: item.slug,
    shortDescription: marketing.shortDescription,
    maxGuests: marketing.maxGuests,
    publicationStatus: item.publicationStatus,
    featured: Boolean(marketing.featured),
    coverImageId: marketing.coverImageId,
    coverThumbnailUrl: coverPopulated,
    sortOrder: marketing.sortOrder,
    physicalUnits,
    revision: item.revision ?? 1,
    hasUnpublishedChanges: Boolean(item.hasUnpublishedChanges),
    updatedAt: item.updatedAt,
  };
}

function serializeRoomTypeFull(item: RoomLean, physicalUnits: number) {
  const marketing = legacyMarketingFromDoc(item);
  return {
    ...serializeRoomTypeList(item, physicalUnits),
    description: marketing.description,
    maxAdults: marketing.maxAdults,
    maxChildren: marketing.maxChildren,
    bedroomCount: marketing.bedroomCount,
    bedConfigurations: marketing.bedConfigurations,
    bathroom: marketing.bathroom,
    bathroomCount: marketing.bathroomCount,
    size: marketing.size,
    sizeUnit: marketing.sizeUnit,
    viewType: marketing.viewType,
    features: marketing.features,
    amenityIds: marketing.amenityIds,
    galleryImageIds: marketing.galleryImageIds,
    galleryItems: marketing.galleryItems,
    videoId: marketing.videoId,
    baseRate: marketing.baseRate,
    priceVisible: Boolean(marketing.priceVisible),
    seoTitle: marketing.seoTitle,
    seoDescription: marketing.seoDescription,
    seoImageId: marketing.seoImageId,
  };
}

export function serializePublishedRoomType(item: RoomLean) {
  const marketing = publishedMarketingFromDoc(item);
  if (!marketing) return null;
  return {
    slug: item.slug,
    name: marketing.name,
    summary: marketing.shortDescription,
    description: marketing.description,
    bedConfiguration: marketing.bedConfigurations[0] || "Not published",
    bathroom: marketing.bathroom,
    viewType: marketing.viewType,
    facilities: marketing.features?.length ? marketing.features : [],
    maxGuests: marketing.maxGuests,
    featured: marketing.featured,
    sortOrder: marketing.sortOrder,
  };
}