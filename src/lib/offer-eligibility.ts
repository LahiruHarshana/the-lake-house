const COLOMBO_TZ = "Asia/Colombo";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function getColomboDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: COLOMBO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function isOfferEligible(
  offer: {
    publicationStatus: string;
    startsOn?: string | null;
    endsOn?: string | null;
    archivedAt?: unknown;
  },
  todayColombo = getColomboDateKey(),
): boolean {
  if (offer.publicationStatus !== "PUBLISHED") return false;
  if (offer.archivedAt) return false;
  const startsOn = offer.startsOn?.trim() || null;
  const endsOn = offer.endsOn?.trim() || null;
  if (startsOn && DATE_RE.test(startsOn) && todayColombo < startsOn) return false;
  if (endsOn && DATE_RE.test(endsOn) && todayColombo > endsOn) return false;
  return true;
}
