import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("admin button styles in globals.css", () => {
  const css = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");

  it("defines .btn-primary alongside .btn-forest", () => {
    expect(css).toContain(".btn-forest,");
    expect(css).toContain(".btn-primary {");
    expect(css).toContain(".admin.dark .btn-primary");
  });

  it("defines disabled button styling for .btn", () => {
    expect(css).toContain(".btn:disabled");
    expect(css).toContain("cursor: not-allowed");
    expect(css).toContain("opacity: 0.48");
  });
});
