export type PublishedExperienceSummary = {
  title: string;
  text?: string;
  summary?: string;
  providerType?: string | null;
  providedByProperty?: boolean;
};

/**
 * Separates published experiences into property-operated items and nearby attractions.
 */
export function partitionPublishedExperiences<T extends PublishedExperienceSummary>(
  items: readonly T[],
): { propertyOperated: T[]; nearbyAttractions: T[] } {
  const propertyOperated: T[] = [];
  const nearbyAttractions: T[] = [];

  for (const item of items) {
    const isProperty = item.providerType
      ? item.providerType === "PROPERTY_OPERATED"
      : item.providedByProperty !== false;

    if (isProperty) {
      propertyOperated.push(item);
    } else {
      nearbyAttractions.push(item);
    }
  }

  return { propertyOperated, nearbyAttractions };
}
