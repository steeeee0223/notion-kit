import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useDatabase, type DatabaseState } from "@/database";
import {
  changeViewSource,
  getViewTable,
  setViewData,
  setViewProperties,
} from "@/database/utils";
import { createTableViewState } from "@/features/menu";
import type { Row } from "@/lib/types";

function row(id: string): Row {
  return { id, properties: {}, createdAt: 0, lastEditedAt: 0 };
}

function createDatabase(): DatabaseState {
  return {
    views: [
      {
        id: "a",
        name: "",
        dataSourceId: "tasks",
        view: createTableViewState(),
      },
      {
        id: "b",
        name: "",
        dataSourceId: "tasks",
        view: createTableViewState(),
      },
    ],
    dataSources: [
      {
        id: "tasks",
        name: "Tasks",
        properties: [
          { id: "title", name: "Name", type: "title" },
          { id: "done", name: "Done", type: "checkbox" },
        ],
        data: [row("r1"), row("r2")],
      },
      {
        id: "notes",
        name: "Notes",
        properties: [{ id: "title", name: "Name", type: "title" }],
        data: [],
      },
    ],
  };
}

function viewTable(state: DatabaseState, viewId: string) {
  const view = state.views.find(({ id }) => id === viewId)!;
  const dataSource = state.dataSources.find(
    ({ id }) => id === view.dataSourceId,
  )!;
  return getViewTable(view, dataSource);
}

describe("database view tables", () => {
  it("keeps property layout and order in the edited view", () => {
    const state = createDatabase();
    const { properties } = viewTable(state, "a");
    const next = setViewProperties(state, "a", [
      { ...properties[1]!, hidden: true, width: "120px" },
      properties[0]!,
    ]);

    expect(viewTable(next, "a").properties).toEqual([
      {
        id: "done",
        name: "Done",
        type: "checkbox",
        hidden: true,
        width: "120px",
      },
      { id: "title", name: "Name", type: "title" },
    ]);
    expect(viewTable(next, "b").properties).toEqual(
      state.dataSources[0]!.properties,
    );
  });

  it("shares property schema changes with other views", () => {
    const state = createDatabase();
    const { properties } = viewTable(state, "a");
    const next = setViewProperties(state, "a", [
      properties[0]!,
      { ...properties[1]!, name: "Completed" },
      { id: "notes", name: "Notes", type: "text" },
    ]);

    expect(viewTable(next, "b").properties.map(({ name }) => name)).toEqual([
      "Name",
      "Completed",
      "Notes",
    ]);
  });

  it("keeps row order in the edited view and shares row values", () => {
    const state = createDatabase();
    const updated = { ...row("r1"), lastEditedAt: 1 };
    const next = setViewData(state, "a", [row("r2"), updated, row("r3")]);

    expect(viewTable(next, "a").data.map(({ id }) => id)).toEqual([
      "r2",
      "r1",
      "r3",
    ]);
    expect(viewTable(next, "b").data).toEqual([updated, row("r2"), row("r3")]);
  });

  it("resets view settings bound to the previous data source", () => {
    const state = setViewProperties(
      {
        ...createDatabase(),
        views: [
          {
            id: "a",
            name: "",
            dataSourceId: "tasks",
            rowOrder: ["r2", "r1"],
            view: {
              ...createTableViewState("board"),
              filters: null,
              dateView: { range: "weekly", datePropertyId: "due" },
            },
          },
        ],
      },
      "a",
      [{ id: "title", name: "Name", type: "title", hidden: true }],
    );

    expect(changeViewSource(state, "a", "notes").views[0]).toEqual({
      id: "a",
      name: "",
      dataSourceId: "notes",
      view: {
        ...createTableViewState("board"),
        dateView: { range: "weekly", datePropertyId: null },
      },
    });
  });
});

describe("useDatabase", () => {
  it("activates a neighbor after deleting the active view", () => {
    const { result } = renderHook(() =>
      useDatabase({
        defaultDatabase: createDatabase(),
        defaultActiveViewId: "a",
      }),
    );

    act(() => result.current.deleteView("a"));

    expect(result.current.database.views.map(({ id }) => id)).toEqual(["b"]);
    expect(result.current.activeView.id).toBe("b");
  });

  it("creates a data source with an active table view", () => {
    const onDatabaseChange = vi.fn();
    const { result } = renderHook(() =>
      useDatabase({ defaultDatabase: createDatabase(), onDatabaseChange }),
    );

    act(() => result.current.createDataSource());

    expect(result.current.activeDataSource.name).toBe("New data source");
    expect(result.current.activeView.dataSourceId).toBe(
      result.current.activeDataSource.id,
    );
    expect(onDatabaseChange).toHaveBeenCalledWith(
      expect.objectContaining({
        action: expect.objectContaining({
          type: "database.source.create",
        }) as unknown,
      }),
    );
  });

  it("routes table changes to the active view", () => {
    const { result } = renderHook(() =>
      useDatabase({
        defaultDatabase: createDatabase(),
        defaultActiveViewId: "b",
      }),
    );

    act(() =>
      result.current.table.onDataChange({
        next: [row("r2"), row("r1")],
        action: {
          id: "move",
          type: "data.row.move",
          payload: { rowId: "r2", previousPosition: 1, nextPosition: 0 },
        },
      }),
    );

    expect(result.current.table.data.map(({ id }) => id)).toEqual(["r2", "r1"]);

    act(() => result.current.setActiveView("a"));

    expect(result.current.table.data.map(({ id }) => id)).toEqual(["r1", "r2"]);
  });
});
