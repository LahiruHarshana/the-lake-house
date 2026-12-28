import type { ReactNode } from "react";
import { preload } from "react-dom";
import { propertyPhotographs } from "@/content/property";

export default function GalleryLayout({ children }: { children: ReactNode }) {
  const hero = propertyPhotographs[0];
  if (hero) preload(hero.src, { as: "image", fetchPriority: "high" });
  return <div data-gallery-stable-shell="">{children}</div>;
}