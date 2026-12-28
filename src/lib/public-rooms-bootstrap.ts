import { officialRooms, propertyPhotographs, type PropertyPhotograph } from "@/content/property";
import type { PublishedRoom } from "@/types/published-room";

const moodSlots: PropertyPhotograph[] = [
  propertyPhotographs[10]!,
  propertyPhotographs[4]!,
  propertyPhotographs[7]!,
  propertyPhotographs[11]!,
  propertyPhotographs[2]!,
];

/** Sync official room list for Suspense fallbacks (matches offline / bootstrap inventory geometry). */
export function bootstrapPublishedRooms(): PublishedRoom[] {
  return officialRooms.map((room, index) => ({
    ...room,
    maxGuests: null,
    rateLabel: null,
    origin: "official-website" as const,
    cover: null,
    gallery: [],
    moodFallback: moodSlots[index % moodSlots.length] ?? null,
    listIndex: index,
  }));
}