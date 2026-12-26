import { expect, it } from "vitest";

import { registryIndex } from "@notion-kit/registry";

import { groupRegistry } from "./registry-groups";

it("table-view-calendar belongs only to the table-view group", () => {
  const groups = groupRegistry(registryIndex);
  const matches = [...groups].filter(([, names]) =>
    names.includes("table-view-calendar"),
  );
  expect(matches.map(([group]) => group)).toEqual(["table-view"]);
});
