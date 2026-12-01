import { describe, expect, it } from "vitest";

import type { ColumnInfo } from "@notion-kit/table-hook";

import { resolveViewProperty } from "@/common/use-view-property";

import { getDatePropertyTimeZone } from "./date-property";

const dateProperty = {
  id: "due",
  name: "Due",
  type: "date",
  config: {},
} satisfies ColumnInfo;

const properties = [
  { id: "title", name: "Name", type: "title", config: {} },
  dateProperty,
  { ...dateProperty, id: "later", name: "Later" },
] satisfies ColumnInfo[];

describe("shared date property selection", () => {
  it.each([
    ["null", null],
    ["missing", "missing"],
    ["hidden", "hidden"],
    ["deleted", "deleted"],
    ["wrong type", "title"],
  ])(
    "ResolveViewProperty_%sPersistedId_ReturnsFirstUsableDate",
    (_scenario, persistedId) => {
      const candidates: ColumnInfo[] = [
        properties[0]!,
        { ...dateProperty, id: "hidden", hidden: true },
        { ...dateProperty, id: "deleted", isDeleted: true },
        ...properties.slice(1),
      ];

      expect(resolveViewProperty(candidates, "date", persistedId)?.id).toBe(
        "due",
      );
    },
  );

  it("ResolveViewProperty_UsablePersistedLastProperty_ReturnsPersistedProperty", () => {
    expect(resolveViewProperty(properties, "date", "later")?.id).toBe("later");
  });

  it.each([
    ["America/New_York", "America/New_York"],
    ["invalid-zone", "UTC"],
  ])(
    "DatePropertyTimeZone_%s_ResolvesAtThePropertyBoundary",
    (tz, expected) => {
      expect(getDatePropertyTimeZone({ ...dateProperty, config: { tz } })).toBe(
        expected,
      );
    },
  );

  it("ResolveViewProperty_NoUsableDate_ReturnsNull", () => {
    expect(
      resolveViewProperty(
        [properties[0]!, { ...dateProperty, hidden: true }],
        "date",
        null,
      ),
    ).toBeNull();
  });
});
