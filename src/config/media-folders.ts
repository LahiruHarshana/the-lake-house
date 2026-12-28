export const MEDIA_FOLDERS = [
  "branding",
  "property",
  "rooms",
  "gallery",
  "experiences",
  "dining",
  "website",
  "videos",
] as const;

export type MediaFolder = (typeof MEDIA_FOLDERS)[number];