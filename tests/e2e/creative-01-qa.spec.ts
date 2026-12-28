import { test, expect } from "@playwright/test";
import {
  gotoPublicHome,
  readExitWelcomeOpacity,
  scrollExitProgress,
  scrollFilmProgress,
  waitWelcomeHeadingSettled,
  heroChromeOverlaps,
} from "./helpers/public-home";

test.describe("creative 01 QA refinement", () => {
  test("story heading is fully visible when settled", async ({ page }) => {
    await gotoPublicHome(page);
    await scrollExitProgress(page, 1);
    const story = page.locator("[data-journey-section='story']");
    await story.scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () => {
        const line = document.querySelector<HTMLElement>("[data-story-line]");
        if (!line) return false;
        const style = window.getComputedStyle(line);
        return Number.parseFloat(style.opacity) > 0.92;
      },
      null,
      { timeout: 10_000 },
    );
    const box = await page.locator("[data-story-line]").boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(120);
    await expect(page.locator("[data-story-line]")).toContainText(/Inspired by nature/i);
  });

  test("journey sections render below the hero", async ({ page }) => {
    await gotoPublicHome(page);
    await scrollExitProgress(page, 1);
    const count = await page.locator("[data-journey-section]").count();
    expect(count).toBeGreaterThanOrEqual(8);
    await expect(page.locator("[data-journey-section='welcome'] h2")).toContainText(/quieter side of Sri Lanka/i);
    await expect(page.locator("#stay [role='tablist']")).toBeVisible();
  });

  test("welcome heading is present and visibly rendered after reveal", async ({ page }) => {
    await gotoPublicHome(page);
    await scrollExitProgress(page, 1);
    const heading = await waitWelcomeHeadingSettled(page);
    await expect(heading).toContainText("A quieter side of Sri Lanka");
    const visibility = await heading.evaluate((node) => {
      const style = window.getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return {
        opacity: Number.parseFloat(style.opacity),
        visibility: style.visibility,
        width: rect.width,
        height: rect.height,
      };
    });
    expect(visibility.opacity).toBeGreaterThan(0.92);
    expect(visibility.visibility).toBe("visible");
    expect(visibility.width).toBeGreaterThan(10);
    expect(visibility.height).toBeGreaterThan(10);
  });

  test("hero video stays paused with scroll-driven seeking", async ({ page }) => {
    await gotoPublicHome(page);
    const video = page.locator("#cinematic-hero video");
    await expect(video).toHaveCount(1);
    await scrollFilmProgress(page, 0.5);
    await expect
      .poll(async () =>
        video.evaluate((node) => {
          const media = node as HTMLVideoElement;
          return { paused: media.paused, autoplay: media.autoplay, t: media.currentTime };
        }),
      )
      .toMatchObject({ paused: true, autoplay: false });
    await scrollFilmProgress(page, 0.25);
    const earlier = await video.evaluate((node) => (node as HTMLVideoElement).currentTime);
    expect(earlier).toBeLessThan(40);
  });

  test.describe("desktop exit overlay", () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    for (const exitProgress of [0.25, 0.5, 0.75, 1]) {
      test(`exit welcome opacity at ${exitProgress * 100}%`, async ({ page }) => {
        await gotoPublicHome(page);
        await scrollExitProgress(page, exitProgress);
        const opacity = await readExitWelcomeOpacity(page);
        expect(opacity).not.toBeNull();
        if (exitProgress <= 0.25) {
          expect(opacity!).toBeLessThan(0.25);
        } else if (exitProgress === 0.5) {
          expect(opacity!).toBeGreaterThan(0.45);
        } else {
          expect(opacity!).toBeGreaterThan(0.92);
        }
      });
    }
  });

  test.describe("desktop header contrast", () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test("bright lake uses dark header foreground", async ({ page }) => {
      await gotoPublicHome(page);
      await scrollFilmProgress(page, 0.05);
      const tone = await page.evaluate(() => document.documentElement.dataset.heroTone);
      expect(tone).toBe("dark");
    });

    test("dark interior uses light header foreground", async ({ page }) => {
      await gotoPublicHome(page);
      await scrollFilmProgress(page, 0.72);
      const tone = await page.evaluate(() => document.documentElement.dataset.heroTone);
      expect(tone).toBe("light");
    });
  });

  test.describe("mobile overlap guard", () => {
    test.describe.configure({ mode: "serial" });
    test.use({ viewport: { width: 393, height: 852 } });

    for (const width of [320, 375, 393, 430]) {
      for (const progress of [0, 0.57, 0.74]) {
        test(`chapter chrome at ${width}px / ${Math.round(progress * 100)}%`, async ({ page }, testInfo) => {
          test.skip(testInfo.project.name !== "mobile", "mobile project only — avoids duplicate desktop-project runs");
          await page.setViewportSize({ width, height: width <= 375 ? 812 : 852 });
          await gotoPublicHome(page);
          expect(await heroChromeOverlaps(page, progress)).toBe(false);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          expect(overflow).toBe(false);
        });
      }
    }
  });
});