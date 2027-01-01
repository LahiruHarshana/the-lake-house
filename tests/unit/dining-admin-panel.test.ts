import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DiningAdminPanel } from "@/components/admin/dining-admin-panel";

describe("DiningAdminPanel labels", () => {
  it("labels each dining field with the public page area it controls", () => {
    const html = renderToStaticMarkup(
      createElement(DiningAdminPanel, {
        record: {
          id: "507f1f77bcf86cd799439011",
          title: "Dining at The Lake House",
          summary: "",
          description: "",
          services: [],
          mealInformation: "",
          publicationStatus: "DRAFT",
        },
      }),
    );

    expect(html).toContain("Dining page title");
    expect(html).toContain("Hero summary");
    expect(html).toContain("Philosophy description");
    expect(html).toContain("Kitchen and meal information");
    expect(html).toContain('for="dining-title"');
    expect(html).toContain('for="dining-summary"');
    expect(html).toContain('for="dining-description"');
    expect(html).toContain('for="dining-meal-information"');
  });
});
