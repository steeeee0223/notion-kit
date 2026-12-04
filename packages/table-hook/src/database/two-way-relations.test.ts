import { describe, expect, it } from "vitest";

import type { Row } from "@/lib/types";
import type { RelationConfig } from "@/plugins/relation";

import { syncTwoWayRelations } from "./two-way-relations";
import type { DatabaseState } from "./types";

function row(id: string, links: string[] = []): Row {
  return {
    id,
    createdAt: 0,
    lastEditedAt: 0,
    properties: {
      title: { id: `${id}-title`, value: id },
      ...(links.length && {
        notes: {
          id: `${id}-notes`,
          value: links.map((link) => ({ id: link, name: link })),
        },
      }),
    },
  };
}

function database(
  config: Partial<RelationConfig> = {},
  tasks: Row[] = [row("task1", ["note1"])],
): DatabaseState {
  return {
    views: [],
    dataSources: [
      {
        id: "tasks",
        name: "Tasks",
        properties: [
          { id: "title", name: "Name", type: "title" },
          {
            id: "notes",
            name: "Notes",
            type: "relation",
            config: { databaseId: "notes", limit: "unlimited", ...config },
          },
        ],
        data: tasks,
      },
      {
        id: "notes",
        name: "Notes",
        properties: [{ id: "title", name: "Name", type: "title" }],
        data: [row("note1"), row("note2")],
      },
    ],
  };
}

const notesOf = (state: DatabaseState) => state.dataSources[1]!;
const tasksOf = (state: DatabaseState) =>
  notesOf(state).data.map(
    ({ properties }): unknown => properties.reverse?.value ?? null,
  );

describe("syncTwoWayRelations", () => {
  it("adds the reverse property and links the rows the relation links", () => {
    const next = syncTwoWayRelations(
      database(),
      database({ reciprocalPropertyId: "reverse" }),
      "tasks",
    );

    expect(notesOf(next).properties.at(-1)).toEqual({
      id: "reverse",
      name: "Tasks",
      type: "relation",
      config: {
        databaseId: "tasks",
        limit: "unlimited",
        reciprocalPropertyId: "notes",
      },
    });
    expect(tasksOf(next)).toEqual([[{ id: "task1", name: "" }], null]);
  });

  it("mirrors linking and unlinking rows", () => {
    const twoWay = { reciprocalPropertyId: "reverse" };
    const linked = syncTwoWayRelations(database(), database(twoWay), "tasks");
    const moved = syncTwoWayRelations(
      linked,
      {
        ...linked,
        dataSources: [
          {
            ...database(twoWay).dataSources[0]!,
            data: [row("task1", ["note2"])],
          },
          notesOf(linked),
        ],
      },
      "tasks",
    );

    expect(tasksOf(moved)).toEqual([[], [{ id: "task1", name: "" }]]);
  });

  it("archives the reverse property when the relation is no longer two-way", () => {
    const linked = syncTwoWayRelations(
      database(),
      database({ reciprocalPropertyId: "reverse" }),
      "tasks",
    );
    const oneWay = syncTwoWayRelations(
      linked,
      {
        ...database(),
        dataSources: [database().dataSources[0]!, notesOf(linked)],
      },
      "tasks",
    );

    expect(
      notesOf(oneWay).properties.find(({ id }) => id === "reverse"),
    ).toMatchObject({ isDeleted: true });
  });
});
