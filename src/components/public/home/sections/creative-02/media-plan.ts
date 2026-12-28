import { propertyPhotographs, type PropertyPhotograph } from "@/content/property";

/** Distinct approved property photographs per homepage section (no room-specific assignment). */
export const sectionPhotos = {
  welcome: propertyPhotographs[1]!,
  passage: propertyPhotographs[3]!,
  storyPrimary: propertyPhotographs[7]!,
  storySecondary: propertyPhotographs[11]!,
  dining: propertyPhotographs[4]!,
  location: propertyPhotographs[9]!,
  invite: propertyPhotographs[14]!,
  stayMood: [
    propertyPhotographs[13]!,
    propertyPhotographs[8]!,
    propertyPhotographs[12]!,
    propertyPhotographs[15]!,
    propertyPhotographs[6]!,
  ] as PropertyPhotograph[],
  gallery: [
    propertyPhotographs[5]!,
    propertyPhotographs[10]!,
    propertyPhotographs[9]!,
    propertyPhotographs[11]!,
    propertyPhotographs[15]!,
  ] as PropertyPhotograph[],
} as const;