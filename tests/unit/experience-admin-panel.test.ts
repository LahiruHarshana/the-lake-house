import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ExperienceAdminPanel } from "@/components/admin/experience-admin-panel";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

describe("ExperienceAdminPanel actions", () => {
  it("shows Edit, Unpublish, and Delete on published items without a Publish button", () => {
    const html = renderToStaticMarkup(
      createElement(ExperienceAdminPanel, {
        initial: [
          {
            id: "507f1f77bcf86cd799439011",
            title: "QA TEST Boat Ride",
            slug: "qa-test-boat-ride",
            summary: "Lake tour",
            providerType: "PROPERTY_OPERATED",
            publicationStatus: "PUBLISHED",
          },
        ],
      }),
    );

    expect(html).toContain(">Edit<");
    expect(html).toContain(">Unpublish<");
    expect(html).toContain(">Delete<");
    expect(html).not.toContain(">Publish<");
  });

  it("shows Edit, Publish, and Delete on draft items", () => {
    const html = renderToStaticMarkup(
      createElement(ExperienceAdminPanel, {
        initial: [
          {
            id: "507f1f77bcf86cd799439012",
            title: "QA TEST Galle Fort Visit",
            slug: "qa-test-galle-fort-visit",
            summary: "Historic walk",
            providerType: "NEARBY_ATTRACTION",
            publicationStatus: "DRAFT",
          },
        ],
      }),
    );

    expect(html).toContain(">Edit<");
    expect(html).toContain(">Publish<");
    expect(html).toContain(">Delete<");
    expect(html).not.toContain(">Unpublish<");
  });
});
