import type { Metadata } from "next";
import { propertyProfile } from "@/content/property";
import { isIndexingEnabled } from "@/config/env";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export function createPublicMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = path === "/" ? siteUrl : `${siteUrl}${path}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: isIndexingEnabled() ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: `${title} · ${propertyProfile.name}`,
      description,
      url,
      siteName: propertyProfile.name,
      locale: "en_LK",
      type: "website",
      images: [{ url: "/images/lake-house-hero-poster.webp", alt: propertyProfile.name, width: 1920, height: 1080 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${propertyProfile.name}`,
      description,
      images: ["/images/lake-house-hero-poster.webp"],
    },
  };
}