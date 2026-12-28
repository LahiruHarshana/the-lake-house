import { randomBytes } from "node:crypto";
import { propertyDateStamp } from "@/lib/stay-dates";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function createBookingReference(date = new Date()) {
  const stamp = propertyDateStamp(date).replaceAll("-", "");
  const bytes = randomBytes(4);
  let suffix = "";
  for (const byte of bytes) {
    suffix += ALPHABET[byte % ALPHABET.length];
  }
  return `LHK-${stamp}-${suffix}`;
}

export function isBookingReference(value: string) {
  return /^LHK-\d{8}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/.test(value);
}
