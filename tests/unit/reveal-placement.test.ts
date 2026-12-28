import { describe, expect, it } from "vitest";
import { revealPlacement } from "@/components/public/home/sections/creative-02/gsap";

describe("revealPlacement", () => {
  const innerHeight = 900;

  it("settles sections above the viewport", () => {
    const root = {
      getBoundingClientRect: () => ({ top: -400, bottom: -40, left: 0, right: 100, width: 100, height: 360, x: 0, y: -400, toJSON: () => ({}) }),
    } as HTMLElement;
    expect(revealPlacement(root, innerHeight)).toBe("settled");
  });

  it("animates sections below the fold", () => {
    const root = {
      getBoundingClientRect: () => ({ top: 1200, bottom: 1500, left: 0, right: 100, width: 100, height: 300, x: 0, y: 1200, toJSON: () => ({}) }),
    } as HTMLElement;
    expect(revealPlacement(root, innerHeight)).toBe("animate");
  });
});