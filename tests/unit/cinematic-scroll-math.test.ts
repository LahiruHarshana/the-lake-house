import { describe, expect, it } from "vitest";
import {
  cinematicViewport,
  horizontalTravel,
  padIndex,
  proximitySnap,
  splitWelcomeHeading,
  splitWords,
  staySnapProgress,
  storyReadingBlocks,
} from "@/components/public/home/cinematic-sections/motion/scroll-math";

describe("cinematic scroll math", () => {
  it("measures horizontal travel from real track geometry", () => {
    expect(horizontalTravel(2400, 1440)).toBe(960);
    expect(horizontalTravel(800, 1440)).toBe(0);
  });

  it("snaps stay progress to published room stops", () => {
    expect(staySnapProgress(0.12, 5)).toBe(0);
    expect(staySnapProgress(0.3, 5)).toBe(0.25);
    expect(proximitySnap(0.27, 5)).toBe(0.25);
    expect(proximitySnap(0.125, 5)).toBe(0.125);
    expect(staySnapProgress(0.4, 1)).toBe(0);
  });

  it("splits approved welcome and dining copy without inventing words", () => {
    expect(splitWelcomeHeading("A quieter side of Sri Lanka.")).toEqual(["A quieter side", "of Sri Lanka."]);
    expect(splitWords("Moments to savour.")).toEqual(["Moments", "to", "savour."]);
  });

  it("builds story reading blocks only from existing sentences", () => {
    const blocks = storyReadingBlocks(
      "Constructed in 2010 and designed by a British architect. The Lake House is a modern villa. It stands on Koggala Lake.",
    );
    expect(blocks.join(" ")).toContain("Constructed in 2010");
    expect(blocks.length).toBeGreaterThan(1);
    expect(blocks.length).toBeLessThanOrEqual(3);
  });

  it("reserves cinematic sticky scenes for large, tall viewports", () => {
    expect(cinematicViewport(1440, 900)).toBe(true);
    expect(cinematicViewport(393, 852)).toBe(false);
    expect(cinematicViewport(1280, 560)).toBe(false);
    expect(padIndex(0)).toBe("01");
  });
});
