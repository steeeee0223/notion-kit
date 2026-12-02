import { useState } from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  useDatabase,
  type DatabaseAction,
  type DatabaseState,
  type DatabaseUpdate,
} from "@/database";
import {
  changeViewSource,
  getViewTable,
  setViewProperties,
} from "@/database/utils";
import { createTableViewState } from "@/features/menu";
import type { Row } from "@/lib/types";
import type { ResourceChangeHandler } from "@/table-contexts/actions";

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

function useEditableDatabase(
  defaultActiveViewId?: string,
  onChange?: ResourceChangeHandler<DatabaseState, DatabaseAction>,
) {
  const [database, setDatabase] = useState(createDatabase);
  return useDatabase({
    database,
    defaultActiveViewId,
    onDatabaseChange: (update) => {
      const change = update(database);
      if (!change) return;
      setDatabase(change.next);
      onChange?.(change);
    },
  });
}

describe("useDatabase", () => {
  it("lets the owner compose updates against its latest database", () => {
    const database = createDatabase();
    const onDatabaseChange = vi.fn<(update: DatabaseUpdate) => void>();
    const onActiveViewChange = vi.fn<(viewId: string) => void>();
    const { result, rerender } = renderHook(
      (props) =>
        useDatabase({ ...props, onDatabaseChange, onActiveViewChange }),
      { initialProps: { database, activeViewId: "a" } },
    );

    act(() => {
      result.current.createView("tasks");
      result.current.createView("notes");
    });

    expect(result.current.database).toBe(database);
    expect(result.current.activeView.id).toBe("a");
    const [firstId, secondId] = onActiveViewChange.mock.calls.map(([id]) => id);
    expect(onActiveViewChange).toHaveBeenCalledTimes(2);
    const [firstUpdate, secondUpdate] = onDatabaseChange.mock.calls.map(
      ([update]) => update,
    );
    const first = firstUpdate?.(database);
    if (!first) throw new Error("Expected a database update");
    expect(firstUpdate?.(database)).toEqual(first);
    expect(secondUpdate?.(first.next)?.next.views.map(({ id }) => id)).toEqual([
      "a",
      "b",
      firstId,
      secondId,
    ]);

    rerender({ database, activeViewId: "b" });
    act(() => result.current.updateView("b", { name: "Renamed" }));

    const accepted = onDatabaseChange.mock.lastCall?.[0](database)?.next;
    if (!accepted) throw new Error("Expected a database update proposal");
    expect(accepted.views).toMatchObject([
      { id: "a" },
      { id: "b", name: "Renamed" },
    ]);
    expect(result.current.activeView.name).toBe("");

    rerender({ database: accepted, activeViewId: "b" });
    expect(result.current.activeView.name).toBe("Renamed");
  });

  it("activates a neighbor after deleting the active view", () => {
    const { result } = renderHook(() => useEditableDatabase("a"));

    act(() => result.current.deleteView("a"));

    expect(result.current.database.views.map(({ id }) => id)).toEqual(["b"]);
    expect(result.current.activeView.id).toBe("b");
  });

  it("creates a data source with an active table view", () => {
    const onDatabaseChange = vi.fn();
    const { result } = renderHook(() =>
      useEditableDatabase(undefined, onDatabaseChange),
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

  it("keeps the edited row order in the active view and shares row values", () => {
    const { result } = renderHook(() => useEditableDatabase("b"));
    const updated = { ...row("r1"), lastEditedAt: 1 };
    const newRow = row("r3");

    act(() =>
      result.current.table.onDataChange({
        next: [row("r2"), updated, newRow],
        action: {
          id: "move",
          type: "data.row.move",
          payload: { rowId: "r2", previousPosition: 1, nextPosition: 0 },
        },
      }),
    );

    expect(result.current.table.data).toEqual([row("r2"), updated, newRow]);

    act(() => result.current.setActiveView("a"));

    expect(result.current.table.data).toEqual([updated, row("r2"), newRow]);
  });
});
