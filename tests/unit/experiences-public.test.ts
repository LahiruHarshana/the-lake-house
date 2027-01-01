import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ExperiencesView } from "@/components/public/experiences/experiences-view";
import { LocationSection } from "@/components/public/home/cinematic-sections/location/location-section";
import { partitionPublishedExperiences } from "@/lib/experiences";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("published experiences rendering", () => {
  it("partitions property-operated experiences from nearby attractions", () => {
    const { propertyOperated, nearbyAttractions } = partitionPublishedExperiences([
      { title: "QA TEST Boat Ride", providerType: "PROPERTY_OPERATED", providedByProperty: true },
      { title: "QA TEST Galle Fort Visit", providerType: "NEARBY_ATTRACTION", providedByProperty: false },
    ]);

    expect(propertyOperated.map((item) => item.title)).toEqual(["QA TEST Boat Ride"]);
    expect(nearbyAttractions.map((item) => item.title)).toEqual(["QA TEST Galle Fort Visit"]);
  });

  it("renders published property experiences and nearby notes on ExperiencesView with readable contrast", () => {
    const html = renderToStaticMarkup(
      createElement(ExperiencesView, {
        eyebrow: "Beyond your stay",
        title: "Discover more",
        description: "Experiences",
        experiences: [
          {
            title: "QA TEST Boat Ride",
            text: "Private dawn boat trip.",
            image: { src: "/images/lake-boat.webp", alt: "Boat" },
          },
        ],
        nearbyNotes: ["QA TEST Galle Fort Visit — Historic ramparts"],
      }),
    );

    expect(html).toContain("QA TEST Boat Ride");
    expect(html).toContain("QA TEST Galle Fort Visit — Historic ramparts");
    expect(html).toContain("text-[#1F4D3A]");
  });

  it("renders published nearby attractions in LocationSection on the Home page", () => {
    const html = renderToStaticMarkup(
      createElement(LocationSection, {
        nearbyNotes: ["QA TEST Galle Fort Visit"],
      }),
    );

    expect(html).toContain("QA TEST Galle Fort Visit");
  });
});
