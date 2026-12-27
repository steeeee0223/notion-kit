/**
 * CSS Bundle E2E Tests
 *
 * Verifies that the pre-built CSS from @notion-kit/ui/style.css is
 * self-contained and usable by external consumers without needing
 * to scan source files or configure Tailwind themselves.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import postcss from "postcss";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);

function loadStyleCSS(): string {
  const cssPath = require.resolve("@notion-kit/ui/style.css");
  return readFileSync(cssPath, "utf-8");
}

describe("CSS Bundle Tests", () => {
  it("should resolve @notion-kit/ui/style.css", () => {
    const cssPath = require.resolve("@notion-kit/ui/style.css");
    expect(cssPath).toBeDefined();
    expect(cssPath).toContain("style.css");
  });

  it("should contain Tailwind CSS reset", () => {
    const css = loadStyleCSS();
    // Tailwind v4 always includes box-sizing reset
    expect(css).toContain("box-sizing:border-box");
  });

  describe("Theme tokens", () => {
    it("should contain :root light theme variables", () => {
      const properties = new Set<string>();
      postcss.parse(loadStyleCSS()).walkRules((rule) => {
        if (!rule.selectors.includes(":root")) return;
        for (const node of rule.nodes) {
          if (node.type === "decl" && node.value.trim())
            properties.add(node.prop);
        }
      });
      for (const property of [
        "--nk-bacPri",
        "--nk-bacSec",
        "--nk-popBac",
        "--nk-texPri",
        "--nk-texSec",
        "--nk-borPri",
        "--nk-bluBacAccPri",
        "--nk-borPriTra",
        "--nk-shaOutMd",
        "--max-list-height",
      ]) {
        expect(properties.has(property), property).toBe(true);
      }
    });

    it("should contain .dark theme overrides", () => {
      const css = loadStyleCSS();
      // .dark selector should exist with overrides
      expect(css).toMatch(/\.dark\s*\{/);
    });
  });

  describe("Utility classes from @notion-kit/ui components", () => {
    it("should contain common layout utilities", () => {
      const css = loadStyleCSS();
      expect(css).toContain(".flex");
      expect(css).toContain(".hidden");
      expect(css).toContain(".relative");
      expect(css).toContain(".absolute");
    });

    it("should contain notion-kit color utilities", () => {
      const css = loadStyleCSS();
      // Custom theme colors used across components
      expect(css).toContain("bg-bacPri");
      expect(css).toContain("bg-popBac");
      expect(css).toContain("text-texPri");
      expect(css).toContain("text-texSec");
      expect(css).toContain("border-borPriTra");
    });

    it("should contain custom utilities", () => {
      const css = loadStyleCSS();
      expect(css).toContain("overflow-x-initial");
    });
  });

  describe("Sub-package CSS coverage", () => {
    it("should contain utilities used by @notion-kit/settings-panel", () => {
      const css = loadStyleCSS();
      // Settings panel uses modal backgrounds, form elements
      expect(css).toContain("bg-bacEle");
      expect(css).toContain("bg-bacSecTra");
    });

    it("should contain utilities used by @notion-kit/table-view", () => {
      const css = loadStyleCSS();
      expect(css).toContain(
        ".aria-selected\\:shadow-notion[aria-selected=true]",
      );
      expect(css).toContain("l-pinned");
    });
  });
});
