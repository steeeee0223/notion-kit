import { describe, expect, it } from "vitest";

import { COLOR, type Color } from "@notion-kit/utils";

import { getReferenceColor } from "./reference-color";

const COLORS = Object.keys(COLOR) as Color[];

describe("getReferenceColor", () => {
  it("picks the color by the first character code", () => {
    expect(getReferenceColor("Ada")).toBe(COLORS[65 % COLORS.length]);
    expect(getReferenceColor("Alan")).toBe(getReferenceColor("Ada"));
    expect(getReferenceColor("Bob")).toBe(COLORS[66 % COLORS.length]);
  });

  it("uses the default color for an empty name", () => {
    expect(getReferenceColor("")).toBe("default");
  });
});
