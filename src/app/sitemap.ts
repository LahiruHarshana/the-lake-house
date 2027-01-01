import type { MetadataRoute } from "next";
import { officialRooms } from "@/content/property";
import { isDatabaseConfigured, isIndexingEnabled } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { BlogPostModel } from "@/server/models";
import { RoomTypeModel } from "@/server/models/hospitality";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexingEnabled()) return [];
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticPaths = [
    "",
    "/about",
    "/rooms",
    "/experiences",
    "/dining",
    "/gallery",
    "/offers",
    "/blog",
    "/booking",
    "/contact",
    "/faq",
    "/privacy-policy",
    "/terms-and-conditions",
    "/cancellation-policy",
  ];

  let roomPaths = officialRooms.map((room) => `/rooms/${room.slug}`);
  let blogPaths: string[] = [];
  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const [publishedRooms, publishedPosts] = await Promise.all([
        RoomTypeModel.find({ publicationStatus: "PUBLISHED" }).select("slug").lean(),
        BlogPostModel.find({ publicationStatus: "PUBLISHED", archivedAt: null }).select("slug").lean(),
      ]);
      if (publishedRooms.length) {
        roomPaths = publishedRooms.map((room) => `/rooms/${room.slug}`);
      }
      blogPaths = publishedPosts.map((post) => `/blog/${post.slug}`);
    } catch {
      // Fall back to static official room slugs when the database is unreachable during build.
    }
  }

  const paths = [...staticPaths, ...roomPaths, ...blogPaths];
  return paths.map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly", priority: path === "" ? 1 : 0.7 }));
}