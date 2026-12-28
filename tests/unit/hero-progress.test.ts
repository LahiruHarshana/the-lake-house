import { describe, expect, it } from "vitest";
import { chapterAt, cinematicHero, stageOpacity } from "@/components/public/home/cinematic-hero/hero.config";

describe("cinematic hero scroll windows", () => {
  it("keeps the lake line visible at the opening frame", () => {
    const lake = cinematicHero.stages[0]!;
    expect(stageOpacity(0, lake.fadeIn, lake.fadeOut)).toBe(1);
    expect(stageOpacity(0.19, lake.fadeIn, lake.fadeOut)).toBeLessThan(0.6);
    expect(stageOpacity(0.24, lake.fadeIn, lake.fadeOut)).toBe(0);
  });

  it("reveals the garden through the middle of the film", () => {
    const garden = cinematicHero.stages[2]!;
    expect(stageOpacity(0.2, garden.fadeIn, garden.fadeOut)).toBe(0);
    expect(stageOpacity(0.375, garden.fadeIn, garden.fadeOut)).toBeCloseTo(0.5);
    expect(stageOpacity(0.43, garden.fadeIn, garden.fadeOut)).toBe(1);
    expect(stageOpacity(0.52, garden.fadeIn, garden.fadeOut)).toBe(0);
  });

  it("holds the courtyard through the final frame", () => {
    const courtyard = cinematicHero.stages[5]!;
    expect(stageOpacity(0.7, courtyard.fadeIn, courtyard.fadeOut)).toBe(0);
    expect(stageOpacity(0.855, courtyard.fadeIn, courtyard.fadeOut)).toBeCloseTo(0.5);
    expect(stageOpacity(1, courtyard.fadeIn, courtyard.fadeOut)).toBe(1);
  });

  it("maps progress onto the six film chapters", () => {
    expect(chapterAt(0).id).toBe("lake");
    expect(chapterAt(0.22).id).toBe("approach");
    expect(chapterAt(0.4).id).toBe("garden");
    expect(chapterAt(0.55).id).toBe("entrance");
    expect(chapterAt(0.7).id).toBe("room");
    expect(chapterAt(0.95).id).toBe("courtyard");
  });
});
