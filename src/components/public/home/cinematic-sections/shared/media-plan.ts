import { localPhotographs, propertyPhotographs, type PropertyPhotograph } from "@/content/property";

/** Distinct approved property photographs for the cinematic homepage. */
export const cinematicPhotos = {
  welcome: localPhotographs.entrance,
  passage: localPhotographs.villaPool,
  story: [localPhotographs.courtyard, localPhotographs.courtyardLight, localPhotographs.poolLake] as PropertyPhotograph[],
  dining: localPhotographs.poolLake,
  location: localPhotographs.jetty,
  invite: localPhotographs.courtyard,
  gallery: [
    localPhotographs.entrance,
    localPhotographs.courtyard,
    localPhotographs.villaPool,
    localPhotographs.poolLake,
    localPhotographs.jetty,
    localPhotographs.lakeBoat,
    localPhotographs.courtyardLight,
    propertyPhotographs[6]!,
  ] as PropertyPhotograph[],
} as const;
