import { describe, expect, it } from "vitest";
import { cmsSectionsSchema } from "@/features/cms/sections";
import { blogBlockSchema, blogPostInputSchema, bodyToSafeParagraphs, sanitizePlainJournalText } from "@/features/blog/schema";
import { offerInputSchema } from "@/features/offers/schema";
import { splitHeadingEmphasis } from "@/lib/editorial-heading";
import { mergeHeroCmsContent } from "@/lib/hero-cms";
import { isOfferEligible } from "@/lib/offer-eligibility";
import { adminNavigationWithAccess, canSeeAdminNavItem } from "@/lib/admin-nav-access";
import { hasPermission } from "@/server/permissions/matrix";

describe("Admin Phase 03 — CMS, Hero, Blog, and Offers", () => {
  it("splits plain heading emphasis without HTML injection", () => {
    expect(splitHeadingEmphasis("Where nature meets stillness.", "stillness.")).toEqual({
      before: "Where nature meets ",
      emphasis: "stillness.",
      after: "",
    });
    expect(splitHeadingEmphasis("Inspired by nature.", "missing")).toEqual({
      before: "Inspired by nature.",
      emphasis: "",
      after: "",
    });
  });

  it("merges Hero CMS copy and poster while preserving technical timing and rejecting unsafe hrefs", () => {
    const merged = mergeHeroCmsContent(
      {
        key: "hero",
        type: "INTRODUCTION",
        visible: true,
        eyebrow: "Koggala Lake",
        heading: "Calm water by morning.",
        emphasis: "morning.",
        description: "Private lakeside residence.",
        primaryCta: { label: "Reserve", href: "javascript:alert(1)" },
        secondaryCta: { label: "About", href: "/about" },
        items: [
          {
            id: "approach",
            title: "Quiet arrival.",
            subtitle: "02 / Arrival",
            badge: "02",
            visible: true,
            sortOrder: 1,
          },
        ],
      },
      { url: "https://res.cloudinary.com/demo/image/upload/hero.webp", alt: "Lake view" },
    );

    expect(merged.poster).toBe("https://res.cloudinary.com/demo/image/upload/hero.webp");
    expect(merged.stages[0]?.heading).toBe("Calm water by morning.");
    expect(merged.stages[0]?.italicLine).toBe("morning.");
    expect(merged.stages[0]?.primaryCta?.href).toBe("/booking");
    expect(merged.stages[0]?.secondaryCta).toEqual({ label: "About", href: "/about" });
    expect(merged.stages[1]?.heading).toBe("Quiet arrival.");
    expect(merged.stages[1]?.fadeIn).toEqual([0.2, 0.25]);
  });

  it("validates structured CMS sections with emphasis and repeater items", () => {
    const parsed = cmsSectionsSchema.safeParse([
      {
        key: "faq",
        type: "TEXT_CONTENT",
        visible: true,
        heading: "Questions & Answers",
        emphasis: "Answers",
        items: [
          {
            id: "q1",
            title: "Can we book the whole villa?",
            description: "Yes, subject to availability.",
            visible: true,
            sortOrder: 0,
          },
        ],
      },
    ]);
    expect(parsed.success).toBe(true);
  });

  it("sanitizes blog copy and blocks unsafe links", () => {
    expect(sanitizePlainJournalText("<script>alert(1)</script><p>Hello lake</p>")).toBe("Hello lake");
    const blocks = bodyToSafeParagraphs("First paragraph.\n\n<b>Second</b> paragraph.");
    expect(blocks).toEqual([
      { type: "paragraph", text: "First paragraph." },
      { type: "paragraph", text: "Second paragraph." },
    ]);

    const unsafeLink = blogBlockSchema.safeParse({
      type: "link",
      label: "Click",
      href: "javascript:alert(1)",
    });
    expect(unsafeLink.success).toBe(false);

    const validPost = blogPostInputSchema.safeParse({
      title: "Monsoon mornings at Koggala",
      excerpt: "Notes from the veranda.",
      body: "Rain on the water.",
    });
    expect(validPost.success).toBe(true);
  });

  it("enforces Offer date eligibility (inclusive endsOn) and draft isolation", () => {
    expect(
      isOfferEligible(
        { publicationStatus: "DRAFT", startsOn: "2026-01-01", endsOn: "2026-12-31" },
        "2026-06-15",
      ),
    ).toBe(false);

    expect(
      isOfferEligible(
        { publicationStatus: "PUBLISHED", startsOn: "2026-06-01", endsOn: "2026-06-15" },
        "2026-06-15",
      ),
    ).toBe(true);

    expect(
      isOfferEligible(
        { publicationStatus: "PUBLISHED", startsOn: "2026-06-01", endsOn: "2026-06-15" },
        "2026-06-16",
      ),
    ).toBe(false);

    const invalidDates = offerInputSchema.safeParse({
      title: "Summer Stay",
      startsOn: "2026-08-10",
      endsOn: "2026-08-01",
    });
    expect(invalidDates.success).toBe(false);
  });

  it("grants Journal and Offers admin nav access only to content roles", () => {
    const websiteGroup = adminNavigationWithAccess.find((g) => g.title === "Website");
    const blogItem = websiteGroup?.items.find((i) => i.href === "/admin/blog");
    const offersItem = websiteGroup?.items.find((i) => i.href === "/admin/offers");
    expect(blogItem).toBeDefined();
    expect(offersItem).toBeDefined();

    expect(canSeeAdminNavItem("CONTENT_EDITOR", blogItem!)).toBe(true);
    expect(canSeeAdminNavItem("PROPERTY_MANAGER", offersItem!)).toBe(true);
    expect(canSeeAdminNavItem("RESERVATION_STAFF", blogItem!)).toBe(false);
    expect(canSeeAdminNavItem("VIEWER", offersItem!)).toBe(true);
    expect(hasPermission("VIEWER", "content.write")).toBe(false);
  });
});
