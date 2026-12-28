import "server-only";
import { connection } from "next/server";
import { connectToDatabase } from "@/server/db/mongoose";
import { GalleryCategoryModel, GalleryItemModel, MediaAssetModel } from "@/server/models";
import {
  addMediaReference,
  galleryItemRef,
  removeMediaReference,
} from "@/server/services/media-reference-service";
import { revalidatePublicContent } from "@/server/services/public-content-service";

export async function listGalleryCategories() {
  await connectToDatabase();
  const categories = await GalleryCategoryModel.find({ publicationStatus: { $ne: "ARCHIVED" } })
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  const counts = await GalleryItemModel.aggregate<{ _id: unknown; count: number }>([
    { $match: { publicationStatus: "PUBLISHED" } },
    { $group: { _id: "$categoryId", count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((row) => [String(row._id), row.count]));
  return categories.map((cat) => ({
    id: String(cat._id),
    name: cat.name,
    slug: cat.slug,
    description: cat.description ?? "",
    publicationStatus: cat.publicationStatus,
    sortOrder: cat.sortOrder ?? 0,
    publishedCount: map.get(String(cat._id)) ?? 0,
  }));
}

export async function listGalleryItems(categoryId?: string) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { publicationStatus: { $ne: "ARCHIVED" } };
  if (categoryId) filter.categoryId = categoryId;
  const items = await GalleryItemModel.find(filter).sort({ sortOrder: 1 }).populate("mediaId").lean();
  return items.map((item) => ({
    id: String(item._id),
    categoryId: String(item.categoryId),
    mediaId: String(item.mediaId?._id ?? item.mediaId),
    secureUrl:
      item.mediaId && typeof item.mediaId === "object" && "secureUrl" in item.mediaId
        ? String((item.mediaId as { secureUrl?: string }).secureUrl)
        : "",
    alt: item.alt || (item.mediaId as { alt?: string })?.alt || "",
    caption: item.caption ?? "",
    featured: Boolean(item.featured),
    sortOrder: item.sortOrder ?? 0,
    publicationStatus: item.publicationStatus,
  }));
}

export async function createGalleryCategory(input: { name: string; slug: string; description?: string }) {
  await connectToDatabase();
  if (await GalleryCategoryModel.findOne({ slug: input.slug.toLowerCase() })) {
    throw new Error("duplicate key slug");
  }
  const created = await GalleryCategoryModel.create({
    name: input.name,
    slug: input.slug.toLowerCase(),
    description: input.description ?? "",
    publicationStatus: "DRAFT",
  });
  return { id: String(created._id), slug: created.slug, name: created.name };
}

export async function createGalleryItem(input: {
  categoryId: string;
  mediaId: string;
  caption?: string;
  alt?: string;
  sortOrder?: number;
}) {
  await connectToDatabase();
  const media = await MediaAssetModel.findById(input.mediaId);
  if (!media) throw new Error("Media asset not found.");
  const created = await GalleryItemModel.create({
    categoryId: input.categoryId,
    mediaId: input.mediaId,
    caption: input.caption ?? "",
    alt: input.alt ?? media.alt,
    sortOrder: input.sortOrder ?? 0,
    publicationStatus: "DRAFT",
  });
  await addMediaReference(input.mediaId, galleryItemRef(String(created._id)));
  return { id: String(created._id) };
}

export async function updateGalleryItem(
  id: string,
  input: Partial<{
    caption: string;
    alt: string;
    sortOrder: number;
    featured: boolean;
    publicationStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  }>,
) {
  await connectToDatabase();
  const item = await GalleryItemModel.findByIdAndUpdate(id, input, { new: true });
  if (!item) return null;
  if (input.publicationStatus === "PUBLISHED") revalidatePublicContent("gallery");
  return { id: String(item._id), publicationStatus: item.publicationStatus };
}

export async function deleteGalleryItem(id: string) {
  await connectToDatabase();
  const item = await GalleryItemModel.findById(id);
  if (!item) return null;
  const mediaId = String(item.mediaId);
  await item.deleteOne();
  await removeMediaReference(mediaId, galleryItemRef(id));
  revalidatePublicContent("gallery");
  return { id };
}

export async function listPublicGalleryPhotographsState() {
  await connection();
  await connectToDatabase();
  const totalCount = await GalleryItemModel.countDocuments({ publicationStatus: { $ne: "ARCHIVED" } });
  const items = await GalleryItemModel.find({ publicationStatus: "PUBLISHED" })
    .sort({ sortOrder: 1 })
    .populate("mediaId")
    .populate({ path: "categoryId", select: "name slug publicationStatus" })
    .lean();
  const photos = items
    .filter((item) => {
      const cat = item.categoryId as { publicationStatus?: string } | null;
      return cat?.publicationStatus === "PUBLISHED";
    })
    .map((item) => {
      const media = item.mediaId as { secureUrl?: string; alt?: string } | null;
      const category = item.categoryId as { name?: string } | null;
      return {
        src: media?.secureUrl ?? "",
        alt: item.alt || media?.alt || "The Lake House Koggala",
        caption: item.caption || category?.name || "",
        category: category?.name || "Property",
      };
    })
    .filter((photo) => photo.src);
  return { totalCount, items: photos };
}

export async function listPublicGalleryPhotographs() {
  const { items } = await listPublicGalleryPhotographsState();
  return items;
}