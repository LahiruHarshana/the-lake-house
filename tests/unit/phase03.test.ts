import { describe, expect, it } from "vitest";
import { cmsSectionsSchema } from "@/features/cms/sections";
import { createEnquiryReference } from "@/lib/enquiry-reference";
import { isSafeHref, slugify } from "@/lib/slug";
import { escapeHtml } from "@/lib/escape-html";
import { hasPermission } from "@/server/permissions/matrix";
import { roomTypeInputSchema } from "@/features/rooms/schema";

describe("phase 03 helpers", () => {
  it("creates URL-safe slugs", () => {
    expect(slugify(" Lake Suite ")).toBe("lake-suite");
  });

  it("rejects unsafe href schemes", () => {
    expect(isSafeHref("/rooms")).toBe(true);
    expect(isSafeHref("javascript:alert(1)")).toBe(false);
  });

  it("escapes HTML in outbound email content", () => {
    expect(escapeHtml(`Tom & "Jerry"`)).toBe("Tom &amp; &quot;Jerry&quot;");
  });

  it("creates enquiry references", () => {
    expect(createEnquiryReference(new Date("2026-12-16T08:00:00+05:30"))).toMatch(/^ENQ-20261216-/);
  });
});

describe("phase 03 permissions", () => {
  it("allows publishing only for roles with publish grants", () => {
    expect(hasPermission("CONTENT_EDITOR", "content.publish")).toBe(true);
    expect(hasPermission("VIEWER", "content.publish")).toBe(false);
    expect(hasPermission("PROPERTY_MANAGER", "rooms.publish")).toBe(true);
  });
});

describe("cms and room validation", () => {
  it("accepts homepage section drafts", () => {
    const result = cmsSectionsSchema.safeParse([
      {
        key: "welcome",
        type: "INTRODUCTION",
        visible: true,
        heading: "A quieter side of Sri Lanka.",
        description: "Discover a peaceful lakeside retreat.",
      },
    ]);
    expect(result.success).toBe(true);
  });

  it("accepts minimal room type drafts", () => {
    const result = roomTypeInputSchema.safeParse({ name: "Garden Room", shortDescription: "Calm views." });
    expect(result.success).toBe(true);
  });
});