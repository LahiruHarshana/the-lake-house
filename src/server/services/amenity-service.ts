import "server-only";
import { slugify } from "@/lib/slug";
import type { z } from "zod";
import type { amenityInputSchema } from "@/features/amenities/schema";
import { connectToDatabase } from "@/server/db/mongoose";
import { AmenityModel, RoomTypeModel } from "@/server/models";
import { revalidatePublicContent } from "@/server/services/public-content-service";

type AmenityInput = z.infer<typeof amenityInputSchema>;

export async function listAmenities(query: { q?: string; active?: boolean; category?: string; includeArchived?: boolean }) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (!query.includeArchived) filter.publicationStatus = { $ne: "ARCHIVED" };
  if (query.active !== undefined) filter.active = query.active;
  if (query.category) filter.category = query.category;
  if (query.q) filter.name = { $regex: query.q, $options: "i" };
  const items = await AmenityModel.find(filter).sort({ sortOrder: 1, name: 1 }).lean();
  const counts = await Promise.all(
    items.map(async (item) => ({
      id: String(item._id),
      count: await countRoomTypesUsingAmenity(String(item._id)),
    })),
  );
  const usage = new Map(counts.map((row) => [row.id, row.count]));
  return items.map((item) => ({ ...serializeAmenity(item), roomTypeCount: usage.get(String(item._id)) ?? 0 }));
}

export async function createAmenity(input: AmenityInput) {
  await connectToDatabase();
  const slug = input.slug ?? slugify(input.name);
  if (await AmenityModel.findOne({ slug })) throw new Error("duplicate key slug");
  const created = await AmenityModel.create({
    ...input,
    slug,
    active: input.active ?? true,
    publicationStatus: input.publicationStatus ?? "PUBLISHED",
  });
  revalidatePublicContent("home");
  revalidatePublicContent("rooms");
  return serializeAmenity(created.toObject());
}

export async function updateAmenity(id: string, input: Partial<AmenityInput>) {
  await connectToDatabase();
  const amenity = await AmenityModel.findById(id);
  if (!amenity) return null;
  if (input.slug && input.slug !== amenity.slug) {
    if (await AmenityModel.findOne({ slug: input.slug, _id: { $ne: id } })) throw new Error("duplicate key slug");
  }
  Object.assign(amenity, input);
  if (input.publicationStatus === "ARCHIVED") amenity.active = false;
  if (input.publicationStatus === "PUBLISHED") amenity.active = true;
  await amenity.save();
  revalidatePublicContent("home");
  revalidatePublicContent("rooms");
  return serializeAmenity(amenity.toObject());
}

export async function countRoomTypesUsingAmenity(id: string) {
  await connectToDatabase();
  const objectId = id;
  return RoomTypeModel.countDocuments({
    $or: [{ amenityIds: objectId }, { "draft.amenityIds": objectId }, { "published.amenityIds": objectId }],
  });
}

export async function deleteAmenity(id: string) {
  await connectToDatabase();
  const inUse = await countRoomTypesUsingAmenity(id);
  if (inUse > 0) {
    throw new Error("Amenity is assigned to room types and cannot be deleted.");
  }
  await AmenityModel.deleteOne({ _id: id });
  revalidatePublicContent("home");
  revalidatePublicContent("rooms");
}

export type PublicAmenityItem = {
  id: string;
  name: string;
  detail: string;
  category: string;
};

export async function listPublicAmenitiesState(): Promise<{
  totalCount: number;
  items: PublicAmenityItem[];
}> {
  await connectToDatabase();
  const totalCount = await AmenityModel.countDocuments({ publicationStatus: { $ne: "ARCHIVED" } });
  const rows = await AmenityModel.find({
    publicationStatus: "PUBLISHED",
    active: true,
    scope: { $in: ["PROPERTY", "BOTH"] },
  })
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  return {
    totalCount,
    items: rows.map((row) => ({
      id: String(row._id),
      name: row.name,
      detail: row.description ?? "",
      category: row.category ?? "",
    })),
  };
}

function serializeAmenity(item: {
  _id: unknown;
  name: string;
  slug: string;
  description?: string;
  iconKey?: string;
  category?: string;
  scope: string;
  active: boolean;
  sortOrder?: number;
}) {
  return {
    id: String(item._id),
    name: item.name,
    slug: item.slug,
    description: item.description ?? "",
    iconKey: item.iconKey ?? "",
    category: item.category ?? "",
    scope: item.scope,
    active: Boolean(item.active),
    publicationStatus: (item as { publicationStatus?: string }).publicationStatus ?? "PUBLISHED",
    sortOrder: item.sortOrder ?? 0,
  };
}