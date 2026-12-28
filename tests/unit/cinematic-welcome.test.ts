import { describe, expect, it } from "vitest";
import { cinematicViewport, splitWelcomeHeading } from "@/components/public/home/cinematic-sections/motion/scroll-math";

describe("cinematic welcome", () => {
  it("splits the approved heading into two editorial lines", () => {
    expect(splitWelcomeHeading("A quieter side of Sri Lanka.")).toEqual(["A quieter side", "of Sri Lanka."]);
  });

  it("keeps the split-screen scene on large viewports only", () => {
    expect(cinematicViewport(393, 852)).toBe(false);
    expect(cinematicViewport(1280, 800)).toBe(true);
  });
});
