import type { MetadataRoute } from "next";
import { isIndexingEnabled } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  if (!isIndexingEnabled()) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/booking/request"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
