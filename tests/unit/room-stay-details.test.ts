import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { RoomDetailCreative } from "@/components/public/rooms/creative-03/room-detail-creative";
import type { PublishedRoom } from "@/types/published-room";

const room: PublishedRoom = {
  slug: "test-room-01",
  name: "Test Room 01",
  summary: "Summary text",
  description: "Room description.",
  bedConfiguration: "1 King bed",
  bathroom: "1 bathroom",
  viewType: "Lake",
  facilities: [],
  source: "official-website",
  maxGuests: 4,
  rateLabel: "LKR 180.00 / night",
  origin: "database",
  cover: null,
  gallery: [],
  moodFallback: null,
  listIndex: 0,
};

describe("Room Stay Details contrast", () => {
  it("renders Stay Details labels and values in dark text on the light card", () => {
    const html = renderToStaticMarkup(
      createElement(RoomDetailCreative, {
        room,
        related: [],
        bookingEngineActive: false,
      }),
    );

    expect(html).toContain("Stay Details");
    expect(html).toContain("1 King bed");
    expect(html).toContain("1 bathroom");
    expect(html).toContain("Up to 4");
    expect(html).toContain("LKR 180.00 / night");
    expect(html).toContain("text-[#4F8F75]");
    expect(html).toContain("text-[#022E24]");
    expect(html).not.toContain("text-white");
    expect(html).not.toContain("rgba(255,255,255,0.62)");
  });
});
