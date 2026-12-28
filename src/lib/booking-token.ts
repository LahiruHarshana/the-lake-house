import { createHash, timingSafeEqual } from "node:crypto";

export function hashPublicBookingToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

function safeEqualUtf8(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Verifies a supplied booking access token against the stored SHA-256 hash,
 * falling back to legacy plaintext `publicAccessToken` only when `storedHash`
 * is absent during the migration transition period.
 */
export function verifyPublicBookingToken(
  suppliedToken: string,
  storedHash?: string | null,
  legacyPlaintextToken?: string | null,
): boolean {
  const trimmed = suppliedToken.trim();
  if (trimmed.length < 16) return false;

  if (storedHash) {
    const suppliedHash = hashPublicBookingToken(trimmed);
    return safeEqualUtf8(suppliedHash, storedHash);
  }

  if (legacyPlaintextToken) {
    return safeEqualUtf8(trimmed, legacyPlaintextToken);
  }

  return false;
}
