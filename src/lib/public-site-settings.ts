import { localPhotographs, propertyProfile } from "@/content/property";
import { isSafeHref } from "@/lib/slug";

export type PublicSiteSettingsDto = {
  propertyName: string;
  tagline: string;
  contactEmail: string;
  phones: readonly { label: string; display: string; href: string }[];
  address: string;
  mapsUrl: string;
  socialLinks: readonly { label: string; href: string }[];
  footerBackgroundUrl: string;
  footerHeading: string;
  footerDescription: string;
  footerCtaLabel: string;
  footerCtaHref: string;
};

const DEFAULT_EMAIL = "info@thelakehousekoggala.com";
const DEFAULT_ADDRESS = `${propertyProfile.address.streetAddress}, ${propertyProfile.address.locality}, ${propertyProfile.address.region}, ${propertyProfile.address.country}`;

export function buildPublicSiteSettingsDto(
  raw: Record<string, unknown> | null,
  footerBackgroundUrl: string | null,
): PublicSiteSettingsDto {
  const str = (key: string) => (raw && typeof raw[key] === "string" ? raw[key].trim() : "");

  const contactEmail = str("contactEmail") || DEFAULT_EMAIL;
  const rawPhones = raw && Array.isArray(raw.phones) ? raw.phones.map((p) => String(p).trim()).filter(Boolean) : [];
  const phones =
    rawPhones.length > 0
      ? rawPhones.map((display, idx) => ({
          label: idx === 0 ? "Primary" : `Line ${idx + 1}`,
          display,
          href: `tel:${display.replace(/[^\d+]/g, "")}`,
        }))
      : propertyProfile.phones;

  const rawSocial =
    raw && Array.isArray(raw.socialLinks)
      ? raw.socialLinks
          .filter(
            (item): item is { label?: unknown; href?: unknown } =>
              Boolean(item && typeof item === "object"),
          )
          .map((item) => ({
            label: typeof item.label === "string" ? item.label.trim() : "",
            href: typeof item.href === "string" ? item.href.trim() : "",
          }))
          .filter((item) => item.label && item.href && isSafeHref(item.href))
      : null;

  const socialLinks = rawSocial !== null && raw ? rawSocial : propertyProfile.social;
  const rawMap = str("mapsUrl");
  const mapsUrl = rawMap && isSafeHref(rawMap) ? rawMap : propertyProfile.mapHref;
  const rawCtaHref = str("footerCtaHref");
  const footerCtaHref = rawCtaHref && isSafeHref(rawCtaHref) ? rawCtaHref : "/booking";

  return {
    propertyName: str("propertyName") || propertyProfile.name,
    tagline: str("tagline") || "Private lakeside villa on Koggala Lake.",
    contactEmail,
    phones,
    address: str("address") || DEFAULT_ADDRESS,
    mapsUrl,
    socialLinks,
    footerBackgroundUrl: footerBackgroundUrl || localPhotographs.poolLake.src,
    footerHeading: str("footerHeading") || "Your lakeside escape awaits.",
    footerDescription:
      str("footerDescription") ||
      "Private whole-villa stays or individual en-suite rooms on the quiet shores of Koggala Lake.",
    footerCtaLabel: str("footerCtaLabel") || "Enquire About Dates",
    footerCtaHref,
  };
}
