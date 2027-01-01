import { describe, expect, it } from "vitest";
import { navigation } from "@/content/property";
import {
  ensureJournalNavItem,
  ensureOffersNavItem,
  ensureRequiredPublicNavItems,
  isJournalHref,
  isOffersHref,
} from "@/lib/public-navigation";

describe("Public journal navigation", () => {
  it("includes Journal in the default public navigation", () => {
    expect(navigation.some((item) => item.href === "/blog" && item.label === "Journal")).toBe(true);
  });

  it("recognizes journal hrefs with or without a trailing slash", () => {
    expect(isJournalHref("/blog")).toBe(true);
    expect(isJournalHref("/blog/")).toBe(true);
    expect(isJournalHref("/gallery")).toBe(false);
  });

  it("inserts Journal before Contact when the saved menu is missing it", () => {
    const items = ensureJournalNavItem(
      [
        { href: "/", label: "Home" },
        { href: "/gallery", label: "Gallery" },
        { href: "/contact", label: "Contact" },
      ],
      () => ({ href: "/blog", label: "Journal" }),
    );

    expect(items.map((item) => item.href)).toEqual(["/", "/gallery", "/blog", "/contact"]);
  });

  it("leaves an existing Journal item in place, including when it is already present", () => {
    const items = ensureJournalNavItem(
      [
        { href: "/blog", label: "Stories" },
        { href: "/contact", label: "Contact" },
      ],
      () => ({ href: "/blog", label: "Journal" }),
    );

    expect(items).toEqual([
      { href: "/blog", label: "Stories" },
      { href: "/contact", label: "Contact" },
    ]);
  });
});

describe("Public offers navigation", () => {
  it("includes Offers in the default public navigation", () => {
    expect(navigation.some((item) => item.href === "/offers" && item.label === "Offers")).toBe(true);
  });

  it("recognizes offers hrefs with or without a trailing slash", () => {
    expect(isOffersHref("/offers")).toBe(true);
    expect(isOffersHref("/offers/")).toBe(true);
    expect(isOffersHref("/blog")).toBe(false);
  });

  it("inserts Offers before Journal when the saved menu is missing it", () => {
    const items = ensureOffersNavItem(
      [
        { href: "/", label: "Home" },
        { href: "/gallery", label: "Gallery" },
        { href: "/blog", label: "Journal" },
        { href: "/contact", label: "Contact" },
      ],
      () => ({ href: "/offers", label: "Offers" }),
    );

    expect(items.map((item) => item.href)).toEqual(["/", "/gallery", "/offers", "/blog", "/contact"]);
  });

  it("adds both Offers and Journal when a saved menu is missing them", () => {
    const items = ensureRequiredPublicNavItems(
      [
        { href: "/", label: "Home" },
        { href: "/gallery", label: "Gallery" },
        { href: "/contact", label: "Contact" },
      ],
      () => ({ href: "/blog", label: "Journal" }),
      () => ({ href: "/offers", label: "Offers" }),
    );

    expect(items.map((item) => item.href)).toEqual(["/", "/gallery", "/offers", "/blog", "/contact"]);
  });
});
