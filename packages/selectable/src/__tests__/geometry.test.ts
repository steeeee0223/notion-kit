import { describe, expect, it } from "vitest";

import {
  candidates,
  rectangle,
  resolveDropZone,
  resolveSelection,
  scrollStep,
} from "../geometry";

const rect = rectangle({ x: 300, y: 100 }, { x: 0, y: 0 });
describe("selection", () => {
  it("includes touching edges but requires the whole item in contain mode", () => {
    const items = [{ id: "a", group: "root", rect }];
    const edge = rectangle({ x: 320, y: 50 }, { x: 300, y: 0 });
    expect([...resolveSelection(items, edge)]).toEqual(["a"]);
    expect(resolveSelection(items, edge, true).size).toBe(0);
  });
  it("selects one sibling group, falling back to the deepest single hit", () => {
    const items = [
      { id: "a", group: "root", rect },
      { id: "b", group: "root", rect },
      { id: "c", group: "b", rect },
      { id: "d", group: "b", rect },
    ];
    expect([...resolveSelection(items, rect)]).toEqual(["a", "b"]);
    expect([...resolveSelection(items.slice(1), rect)]).toEqual(["c", "d"]);
    expect([...resolveSelection(items.slice(1, 3), rect)]).toEqual(["c"]);
  });
});
describe("drop resolution", () => {
  it("splits at the sides while preserving nesting and vertical sorting", () => {
    const row = rectangle({ x: 0, y: 0 }, { x: 240, y: 36 });
    for (const [x, y, direction] of [
      [4, 18, "left"],
      [238, 18, "right"],
      [120, 18, "onto"],
      [2, 3, "above"],
      [238, 34, "below"],
    ] as const) {
      const zones = candidates(
        "row",
        row,
        { x, y },
        ["above", "below", "onto", "left", "right"],
        1,
      );
      expect(resolveDropZone(zones, x)[0]?.direction).toBe(direction);
    }
  });
  it("prioritizes containers before distance and suppresses onto only below 7px", () => {
    const outer = rectangle({ x: 0, y: 5 }, { x: 300, y: 105 });
    for (const y of [6, 7]) {
      const p = { x: 100, y };
      const zones = [
        ...candidates("inner", rect, p, ["above", "onto"], 2),
        ...candidates("outer", outer, p, ["above"], 1),
      ];
      expect(resolveDropZone(zones, p.x)[0]).toMatchObject({
        key: "inner",
        direction: y === 6 ? "above" : "onto",
      });
    }
  });
  it("limits tall rows to 25px insets and permits trailing space on the last item", () => {
    expect(candidates("a", rect, { x: 10, y: 26 }, ["above"], 0)).toEqual([]);
    expect(candidates("a", rect, { x: 10, y: 226 }, ["below"], 0)).toEqual([]);
    expect(
      candidates("a", rect, { x: 10, y: 226 }, ["below"], 0, true),
    ).toHaveLength(1);
  });
  it("chooses the deepest reached indentation within two pixels", () => {
    const p = { x: 140, y: 100 };
    const zones = [
      ...candidates("outer", rect, p, ["below"], 0),
      ...candidates(
        "inner",
        rectangle({ x: 80, y: 0 }, { x: 300, y: 102 }),
        p,
        ["below"],
        0,
      ),
    ];
    expect(resolveDropZone(zones, p.x).map((z) => z.key)).toEqual([
      "inner",
      "outer",
    ]);
    expect(resolveDropZone(zones, 60).map((z) => z.key)).toEqual(["outer"]);
  });
});
it("accelerates quadratically and caps outside the scrollport", () => {
  expect([60, 30, 0, -20].map((distance) => scrollStep(distance, 600))).toEqual(
    [0, 8.25, 30, 30],
  );
  expect(scrollStep(49, 600, true)).toBe(0);
  expect(scrollStep(61, 600, false, true)).toBeGreaterThan(0);
});
