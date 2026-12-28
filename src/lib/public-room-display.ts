import { localPhotographs, propertyPhotographs } from "@/content/property";
import type { PublicRoomImage, PublishedRoom } from "@/types/published-room";

const moodPool = [
  localPhotographs.villaPool,
  localPhotographs.poolLake,
  localPhotographs.courtyard,
  localPhotographs.courtyardLight,
  localPhotographs.entrance,
];

function moodFallbackImage(index: number, roomName: string): PublicRoomImage {
  const photo = moodPool[index % moodPool.length] ?? propertyPhotographs[13]!;
  return {
    src: photo.src,
    alt: `Shared property atmosphere — not a photograph of ${roomName}`,
    caption: photo.caption,
    verifiedRoomMedia: false,
  };
}

export function roomDisplayImage(room: PublishedRoom): PublicRoomImage {
  if (room.cover?.verifiedRoomMedia) return room.cover;
  return moodFallbackImage(room.listIndex, room.name);
}

export function verifiedGalleryImages(room: PublishedRoom): PublicRoomImage[] {
  const items: PublicRoomImage[] = [];
  if (room.cover?.verifiedRoomMedia) items.push(room.cover);
  for (const image of room.gallery) {
    if (image.verifiedRoomMedia && !items.some((item) => item.src === image.src)) {
      items.push(image);
    }
  }
  return items;
}