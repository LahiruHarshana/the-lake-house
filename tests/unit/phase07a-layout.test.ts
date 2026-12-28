import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HeaderNavPlaceholder, RoomRailSkeleton } from "@/components/public/section-skeletons";

describe("phase07a layout placeholders", () => {
  it("header placeholder matches live header height", () => {
    const html = renderToStaticMarkup(createElement(HeaderNavPlaceholder));
    expect(html).toContain("5rem");
    expect(html).toContain("fixed");
  });

  it("room rail skeleton reserves card height", () => {
    const html = renderToStaticMarkup(createElement(RoomRailSkeleton));
    expect(html).toContain("22rem");
  });
});