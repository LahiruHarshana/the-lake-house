import type { PropertyPhotograph, PublicRoom } from "@/content/property";

export type PublicRoomImage = {
  src: string;
  alt: string;
  caption: string;
  verifiedRoomMedia: boolean;
};

export type PublishedRoom = PublicRoom & {
  maxGuests: number | null;
  rateLabel: string | null;
  origin: "database" | "official-website";
  cover: PublicRoomImage | null;
  gallery: PublicRoomImage[];
  moodFallback: PropertyPhotograph | null;
  listIndex: number;
};