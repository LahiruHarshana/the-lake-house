import "server-only";
import { cache } from "react";
import { officialRooms, type PublicRoom } from "@/content/property";
import { isDatabaseConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { ReviewModel, RoomTypeModel } from "@/server/models";
import { AmenityModel } from "@/server/models/hospitality";
import { logger } from "@/lib/logger";
import { getMoodFallbackPhoto, resolvePublishedRoomMedia } from "@/server/services/public-room-media";
import type { PublishedRoom } from "@/types/published-room";

export type { PublishedRoom } from "@/types/published-room";

export const listPublicRooms = cache(async (): Promise<{ rooms: PublishedRoom[]; origin: PublishedRoom["origin"] }> => {
  if (!isDatabaseConfigured()) {
    return {
      origin: "official-website",
      rooms: officialRooms.map((room, index) => asOfficial(room, index)),
    };
  }
  try {
    await connectToDatabase();
    const total = await RoomTypeModel.countDocuments({});
    if (total > 0) {
      const records = await RoomTypeModel.find({ publicationStatus: "PUBLISHED" }).sort({ sortOrder: 1 }).lean();
      const { serializePublishedRoomType } = await import("@/server/services/room-type-service");
      const serialized = records
        .map((doc) => ({
          doc,
          base: serializePublishedRoomType(doc as Parameters<typeof serializePublishedRoomType>[0]),
        }))
        .filter((entry): entry is { doc: (typeof records)[number]; base: NonNullable<ReturnType<typeof serializePublishedRoomType>> } => Boolean(entry.base));

      const allAmenityIds = [
        ...new Set(serialized.flatMap((entry) => entry.base.amenityIds ?? [])),
      ];
      const amenityDocs =
        allAmenityIds.length > 0
          ? await AmenityModel.find({
              _id: { $in: allAmenityIds },
              active: true,
              publicationStatus: { $ne: "ARCHIVED" },
            })
              .select("_id name")
              .lean()
          : [];
      const amenityNameById = new Map(amenityDocs.map((a) => [String(a._id), a.name]));

      const rooms: PublishedRoom[] = [];
      for (let index = 0; index < serialized.length; index++) {
        const { doc, base } = serialized[index]!;
        const media = await resolvePublishedRoomMedia(doc, index);
        const amenityNames = (base.amenityIds ?? [])
          .map((id) => amenityNameById.get(id))
          .filter((name): name is string => Boolean(name));
        const mergedFacilities = [...new Set([...amenityNames, ...base.facilities])];
        rooms.push({
          ...base,
          source: "official-website",
          rateLabel: base.rateLabel ?? null,
          origin: "database",
          cover: media.cover,
          gallery: media.gallery,
          moodFallback: media.moodFallback,
          listIndex: index,
          facilities:
            mergedFacilities.length > 0
              ? mergedFacilities
              : officialRooms.find((r) => r.slug === base.slug)?.facilities ?? [],
        });
      }
      return { origin: "database", rooms };
    }
    return {
      origin: "official-website",
      rooms: officialRooms.map((room, index) => asOfficial(room, index)),
    };
  } catch (error) {
    logger.warn("Published rooms fell back to the official website inventory.", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return {
      origin: "official-website",
      rooms: officialRooms.map((room, index) => asOfficial(room, index)),
    };
  }
});

export async function getPublicRoom(slug: string) {
  const { rooms, origin } = await listPublicRooms();
  const room = rooms.find((item) => item.slug === slug) ?? null;
  return { room, origin };
}

export const listApprovedReviews = cache(async () => {
  if (!isDatabaseConfigured()) return [];
  try {
    await connectToDatabase();
    const reviews = await ReviewModel.find({ moderationStatus: "APPROVED" })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();
    return reviews.map((review) => ({
      id: String(review._id),
      guestName: review.authorizedName ? review.guestName : "Guest",
      source: review.source,
      rating: review.rating,
      body: review.body,
      publishedOn: review.publishedOn,
    }));
  } catch (error) {
    logger.warn("Approved reviews could not be loaded.", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return [];
  }
});

function asOfficial(room: PublicRoom, index: number): PublishedRoom {
  return {
    ...room,
    maxGuests: null,
    rateLabel: null,
    origin: "official-website",
    cover: null,
    gallery: [],
    moodFallback: getMoodFallbackPhoto(index),
    listIndex: index,
  };
}
