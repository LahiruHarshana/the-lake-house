import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DiningSection } from "@/components/public/home/cinematic-sections/dining/dining-section";
import { ScrollWordReveal } from "@/components/public/openbrief/ScrollWordReveal";
import { RoomDetailCreative } from "@/components/public/rooms/creative-03/room-detail-creative";
import { splitParagraphs } from "@/lib/text";
import type { PublishedDiningContent } from "@/server/services/dining-admin-service";
import type { PublishedRoom } from "@/types/published-room";

describe("paragraph break preservation", () => {
  it("splits text on blank lines while trimming empty paragraphs", () => {
    const input = "First paragraph.\n\nSecond paragraph.\r\n\r\n  \nThird paragraph.";
    expect(splitParagraphs(input)).toEqual([
      "First paragraph.",
      "Second paragraph.",
      "Third paragraph.",
    ]);
  });

  it("renders separate <p> elements in ScrollWordReveal for multi-paragraph dining descriptions", () => {
    const html = renderToStaticMarkup(
      createElement(ScrollWordReveal, {
        text: "First dining paragraph.\n\nSecond dining paragraph.\n\nThird dining paragraph.",
      }),
    );

    const pMatches = html.match(/<p>/g) ?? [];
    expect(pMatches).toHaveLength(3);
    expect(html).toContain("First");
    expect(html).toContain("Second");
    expect(html).toContain("Third");
  });

  it("renders separate <p> elements on the Home dining section for multi-paragraph descriptions", () => {
    const dining: PublishedDiningContent = {
      title: "Dining at The Lake House",
      summary: "Summary",
      description:
        "First dining paragraph.\n\nSecond dining paragraph.\n\nThird dining paragraph.",
      services: [],
      mealInformation: "",
      enquiryCtaLabel: "Explore Dining",
      enquiryCtaHref: "/dining",
      coverImage: null,
    };

    const html = renderToStaticMarkup(createElement(DiningSection, { dining }));

    expect(html).toContain("First dining paragraph.</p>");
    expect(html).toContain("Second dining paragraph.</p>");
    expect(html).toContain("Third dining paragraph.</p>");
  });

  it("renders separate <p> elements in Room Overview for multi-paragraph room descriptions", () => {
    const room: PublishedRoom = {
      slug: "test-room-02",
      name: "Test Room 02",
      summary: "Summary text",
      description: "First room paragraph.\n\nSecond room paragraph.\n\nThird room paragraph.",
      bedConfiguration: "King",
      bathroom: "En-suite",
      viewType: "Lake",
      facilities: [],
      source: "official-website",
      maxGuests: 2,
      rateLabel: null,
      origin: "database",
      cover: null,
      gallery: [],
      moodFallback: null,
      listIndex: 0,
    };

    const html = renderToStaticMarkup(
      createElement(RoomDetailCreative, {
        room,
        related: [],
        bookingEngineActive: false,
      }),
    );

    expect(html).toContain("First room paragraph.</p>");
    expect(html).toContain("Second room paragraph.</p>");
    expect(html).toContain("Third room paragraph.</p>");
  });
});
