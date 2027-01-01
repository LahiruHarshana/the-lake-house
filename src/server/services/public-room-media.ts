import "server-only";
import mongoose from "mongoose";
import { propertyPhotographs, type PropertyPhotograph } from "@/content/property";
import { MediaAssetModel } from "@/server/models";
import { publishedMarketingFromDoc } from "@/server/services/room-type-content";

import type { PublicRoomImage } from "@/types/published-room";
export type { PublicRoomImage } from "@/types/published-room";

type RoomDoc = Parameters<typeof publishedMarketingFromDoc>[0];

function assetFromUnknown(value: unknown): PublicRoomImage | null {
  if (!value || typeof value !== "object") return null;
  const row = value as { secureUrl?: string; alt?: string; altText?: string; caption?: string };
  if (!row.secureUrl) return null;
  return {
    src: row.secureUrl,
    alt: row.alt?.trim() || row.altText?.trim() || row.caption?.trim() || "Room photograph",
    caption: row.caption?.trim() || "",
    verifiedRoomMedia: true,
  };
}

async function loadAsset(id: string | null | undefined) {
  const mediaId = id ? String(id) : "";
  if (!mediaId || !mongoose.Types.ObjectId.isValid(mediaId)) return null;
  const asset = await MediaAssetModel.findById(mediaId).lean();
  return assetFromUnknown(asset);
}

export async function resolvePublishedRoomMedia(doc: RoomDoc, listIndex: number) {
  const marketing = publishedMarketingFromDoc(doc);
  if (!marketing) {
    return { cover: null as PublicRoomImage | null, gallery: [] as PublicRoomImage[], moodFallback: moodPhoto(listIndex) };
  }

  let cover = await loadAsset(marketing.coverImageId);

  const gallery: PublicRoomImage[] = [];
  const sorted = [...(marketing.galleryItems ?? [])].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  for (const item of sorted) {
    const fromItem = await loadAsset(item.mediaId);
    if (fromItem) {
      gallery.push({
        ...fromItem,
        alt: item.alt?.trim() || fromItem.alt,
        caption: item.caption?.trim() || fromItem.caption,
      });
    }
  }

  if (!cover && gallery[0]) {
    cover = gallery[0];
  }

  return {
    cover,
    gallery: cover && gallery[0]?.src === cover.src ? gallery.slice(1) : gallery,
    moodFallback: cover ? null : moodPhoto(listIndex),
  };
}

const moodPool = [13, 8, 12, 15, 6].map((index) => propertyPhotographs[index]!).filter(Boolean);

export function getMoodFallbackPhoto(index: number): PropertyPhotograph {
  return moodPool[index % moodPool.length] ?? propertyPhotographs[13]!;
}

function moodPhoto(index: number): PropertyPhotograph {
  return getMoodFallbackPhoto(index);
}

export function moodFallbackImage(index: number, roomName: string): PublicRoomImage {
  const photo = moodPhoto(index);
  return {
    src: photo.src,
    alt: `Shared property atmosphere — not a photograph of ${roomName}`,
    caption: photo.caption,
    verifiedRoomMedia: false,
  };
}