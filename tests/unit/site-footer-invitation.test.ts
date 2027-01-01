import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteFooter } from "@/components/public/footer/site-footer";
import { buildPublicSiteSettingsDto } from "@/lib/public-site-settings";

describe("SiteFooter invitation settings", () => {
  it("renders default invitation heading above the footer when no custom heading is set", () => {
    const settings = buildPublicSiteSettingsDto(null, null);
    const html = renderToStaticMarkup(createElement(SiteFooter, { settings }));

    expect(html).toContain("Your lakeside escape awaits.");
    expect(html.indexOf("Your lakeside escape awaits.")).toBeLessThan(html.indexOf("<footer"));
  });

  it("renders custom footer invitation heading, description, and CTA from site settings", () => {
    const settings = buildPublicSiteSettingsDto(
      {
        footerHeading: "QA TEST Your stay awaits.",
        footerDescription: "Custom invitation description.",
        footerCtaLabel: "Plan Your Stay",
        footerCtaHref: "/contact",
      },
      "https://res.cloudinary.com/demo/image/upload/sample.jpg",
    );
    const html = renderToStaticMarkup(createElement(SiteFooter, { settings }));

    expect(html).toContain("QA TEST Your stay awaits.");
    expect(html).toContain("Custom invitation description.");
    expect(html).toContain("Plan Your Stay");
    expect(html).toContain('href="/contact"');
    expect(html.indexOf("QA TEST Your stay awaits.")).toBeLessThan(html.indexOf("<footer"));
  });
});
