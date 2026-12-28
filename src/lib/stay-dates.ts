export const PROPERTY_TIMEZONE = "Asia/Colombo";

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function assertStayDate(value: string) {
  const match = DATE_PATTERN.exec(value);
  if (!match) {
    throw new Error("Dates must use YYYY-MM-DD.");
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    throw new Error("Date is not a real calendar day.");
  }
  return { year, month, day };
}

export function addCalendarDays(isoDate: string, days: number) {
  const { year, month, day } = assertStayDate(isoDate);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return utc.toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string) {
  const start = assertStayDate(checkIn);
  const end = assertStayDate(checkOut);
  const startUtc = Date.UTC(start.year, start.month - 1, start.day);
  const endUtc = Date.UTC(end.year, end.month - 1, end.day);
  return Math.round((endUtc - startUtc) / 86_400_000);
}

/** Check-in is inclusive and check-out is exclusive. */
export function eachStayNight(checkIn: string, checkOut: string) {
  const nights = nightsBetween(checkIn, checkOut);
  if (nights <= 0) {
    throw new Error("Check-out must be after check-in.");
  }
  if (nights > 60) {
    throw new Error("Stays longer than 60 nights need direct confirmation.");
  }
  return Array.from({ length: nights }, (_, index) => addCalendarDays(checkIn, index));
}

export function propertyDateStamp(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PROPERTY_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
