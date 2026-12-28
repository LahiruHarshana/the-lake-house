import { randomBytes } from "node:crypto";
import { propertyDateStamp } from "@/lib/stay-dates";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function createEnquiryReference(date = new Date()) {
  const stamp = propertyDateStamp(date).replaceAll("-", "");
  const bytes = randomBytes(3);
  let suffix = "";
  for (const byte of bytes) {
    suffix += ALPHABET[byte % ALPHABET.length];
  }
  return `ENQ-${stamp}-${suffix}`;
}