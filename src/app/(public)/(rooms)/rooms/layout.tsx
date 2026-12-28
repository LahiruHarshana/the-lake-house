import type { ReactNode } from "react";
import { preload } from "react-dom";
import { propertyPhotographs } from "@/content/property";

export default function RoomsLayout({ children }: { children: ReactNode }) {
  const lcp = propertyPhotographs[10];
  if (lcp) preload(lcp.src, { as: "image", fetchPriority: "high" });
  return <div data-rooms-stable-shell="">{children}</div>;
}