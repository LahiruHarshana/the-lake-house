import { afterEach, describe, expect, it, vi } from "vitest";
import { smoothScrollConfig } from "@/components/public/motion/smooth-scroll-config";
import { smoothScrollController } from "@/components/public/motion/smooth-scroll-controller";

describe("smoothScrollController.resetScroll", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("enables stopInertiaOnNavigate in smoothScrollConfig", () => {
    expect(smoothScrollConfig.stopInertiaOnNavigate).toBe(true);
  });

  it("resets native window scroll immediately to top", () => {
    const scrollTo = vi.fn();
    vi.stubGlobal("window", { scrollTo });

    smoothScrollController.resetScroll();

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "instant" });
  });

  it("resets Lenis immediately with force and zero offset when active", () => {
    const scrollTo = vi.fn();
    vi.stubGlobal("window", { scrollTo });

    const lenisMock = { scrollTo: vi.fn() };
    (smoothScrollController as unknown as { lenis: typeof lenisMock | null }).lenis = lenisMock;

    try {
      smoothScrollController.resetScroll();

      expect(lenisMock.scrollTo).toHaveBeenCalledWith(0, {
        immediate: true,
        force: true,
        offset: 0,
      });
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "instant" });
    } finally {
      (smoothScrollController as unknown as { lenis: null }).lenis = null;
    }
  });
});
