import { expect, it } from "vitest";

import type { Row } from "@/lib/types";
import type { RelationConfig } from "@/plugins/relation";

import { syncTwoWayRelations } from "./two-way-relations";
import type { DatabaseState } from "./types";

function row(id: string, targetId?: string): Row {
  return {
    id,
    createdAt: 0,
    lastEditedAt: 0,
    properties: targetId
      ? { notes: { id: "link", value: [{ id: targetId, name: targetId }] } }
      : {},
  };
}

const config: RelationConfig = { databaseId: "notes", limit: "unlimited" };
const database: DatabaseState = {
  views: [],
  dataSources: [
    {
      id: "tasks",
      name: "Tasks",
      properties: [{ id: "notes", name: "Notes", type: "relation", config }],
      data: [row("task", "note1")],
    },
    {
      id: "notes",
      name: "Notes",
      properties: [],
      data: [row("note1"), row("note2")],
    },
  ],
};

it("backfills and updates reciprocal links, then archives the reverse property", () => {
  const [tasks, notes] = database.dataSources;
  const relation = {
    ...tasks!.properties[0]!,
    config: { ...config, reciprocalPropertyId: "reverse" },
  };
  const source = { ...tasks!, properties: [relation] };
  const linked = syncTwoWayRelations(
    database,
    { ...database, dataSources: [source, notes!] },
    "tasks",
  );
  const target = linked.dataSources[1]!;
  expect(target.properties[0]).toEqual({
    id: "reverse",
    name: "Tasks",
    type: "relation",
    config: {
      databaseId: "tasks",
      limit: "unlimited",
      reciprocalPropertyId: "notes",
    },
  });
  expect(target.data[0]?.properties.reverse?.value).toEqual([
    { id: "task", name: "" },
  ]);

  const moved = syncTwoWayRelations(
    linked,
    {
      ...linked,
      dataSources: [{ ...source, data: [row("task", "note2")] }, target],
    },
    "tasks",
  );
  expect(
    moved.dataSources[1]?.data.map(
      ({ properties }): unknown => properties.reverse?.value,
    ),
  ).toEqual([[], [{ id: "task", name: "" }]]);

  const disabled = syncTwoWayRelations(
    moved,
    {
      ...moved,
      dataSources: [tasks!, moved.dataSources[1]!],
    },
    "tasks",
  );
  expect(disabled.dataSources[1]?.properties[0]).toMatchObject({
    isDeleted: true,
  });
});
