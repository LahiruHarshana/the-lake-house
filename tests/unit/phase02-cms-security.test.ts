import { describe, expect, it } from "vitest";
import { hashPublicBookingToken, verifyPublicBookingToken } from "@/lib/booking-token";
import { buildPublicSiteSettingsDto } from "@/lib/public-site-settings";

describe("buildPublicSiteSettingsDto", () => {
  it("returns safe defaults when database settings are absent", () => {
    const dto = buildPublicSiteSettingsDto(null, null);
    expect(dto.contactEmail).toBe("info@thelakehousekoggala.com");
    expect(dto.footerCtaHref).toBe("/booking");
    expect(dto.socialLinks.length).toBeGreaterThan(0);
    expect(Object.keys(dto)).not.toContain("enquiryEmail");
    expect(Object.keys(dto)).not.toContain("indexingEnabled");
  });

  it("preserves intentionally cleared socialLinks when a settings record exists", () => {
    const dto = buildPublicSiteSettingsDto(
      {
        propertyName: "The Lake House Koggala",
        contactEmail: "concierge@thelakehousekoggala.com",
        socialLinks: [],
        mapsUrl: "javascript:alert(1)",
        footerCtaHref: "data:text/html,evil",
      },
      "https://res.cloudinary.com/demo/image/upload/footer.webp",
    );
    expect(dto.contactEmail).toBe("concierge@thelakehousekoggala.com");
    expect(dto.socialLinks).toEqual([]);
    expect(dto.mapsUrl).toContain("google.com/maps");
    expect(dto.footerCtaHref).toBe("/booking");
    expect(dto.footerBackgroundUrl).toBe("https://res.cloudinary.com/demo/image/upload/footer.webp");
  });
});

describe("booking publicAccessToken hashing & compatibility", () => {
  const sampleToken = "aBcDeFgHiJkLmNoPqRsTuVwXyZ012345";

  it("hashes tokens deterministically with SHA-256 and verifies them", () => {
    const hash = hashPublicBookingToken(sampleToken);
    expect(hash).toHaveLength(64);
    expect(hash).not.toBe(sampleToken);
    expect(verifyPublicBookingToken(sampleToken, hash, null)).toBe(true);
    expect(verifyPublicBookingToken("wrong-token-value-1234567890", hash, null)).toBe(false);
    expect(verifyPublicBookingToken("short", hash, null)).toBe(false);
  });

  it("supports legacy plaintext tokens only when hash is absent", () => {
    expect(verifyPublicBookingToken(sampleToken, null, sampleToken)).toBe(true);
    expect(verifyPublicBookingToken("wrong-legacy-token-123456", null, sampleToken)).toBe(false);

    const newHash = hashPublicBookingToken("newTokenValue1234567890abcdef");
    expect(verifyPublicBookingToken(sampleToken, newHash, sampleToken)).toBe(false);
  });
});
