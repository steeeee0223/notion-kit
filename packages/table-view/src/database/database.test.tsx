import { useRef, useState } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent, {
  PointerEventsCheckLevel,
} from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  createTableViewState,
  type DatabaseAction,
  type DatabaseState,
  type ResourceChangeHandler,
} from "@notion-kit/table-hook";

import { MenuSurfaceObject } from "@/__tests__/component-objects/menu-surface";
import {
  RelatedToMenuObject,
  RelationEditorObject,
} from "@/__tests__/component-objects/relation-menus";
import { renderTableView } from "@/__tests__/component-objects/render-table-view";
import { TableViewObject } from "@/__tests__/component-objects/table-view";
import { ViewsMenuObject } from "@/__tests__/component-objects/views-menu";
import { mockData, mockProperties, mockResizeObserver } from "@/__tests__/mock";

import { Database } from "./database";

mockResizeObserver();

function createDatabase(): DatabaseState {
  return {
    views: [
      {
        id: "tasks-table",
        name: "All tasks",
        dataSourceId: "tasks",
        view: createTableViewState(),
      },
      {
        id: "notes-table",
        name: "All notes",
        dataSourceId: "notes",
        view: createTableViewState(),
      },
    ],
    dataSources: [
      {
        id: "tasks",
        name: "Tasks",
        properties: mockProperties,
        data: mockData,
      },
      {
        id: "notes",
        name: "Notes",
        properties: [{ id: "title", name: "Name", type: "title" }],
        data: [
          {
            id: "note1",
            properties: { title: { id: "cell", value: "Note A" } },
            createdAt: 0,
            lastEditedAt: 0,
          },
        ],
      },
    ],
  };
}

function renderDatabase({
  onDatabaseChange,
  readOnly = false,
}: {
  onDatabaseChange?: ResourceChangeHandler<DatabaseState, DatabaseAction>;
  readOnly?: boolean;
} = {}) {
  const user = userEvent.setup({
    pointerEventsCheck: PointerEventsCheckLevel.Never,
  });
  function ControlledDatabase() {
    const [database, setDatabase] = useState(createDatabase);
    // One event can send several updates; each applies to the latest result.
    const latest = useRef(database);
    return (
      <Database
        database={database}
        onDatabaseChange={
          readOnly
            ? undefined
            : (update) => {
                const change = update(latest.current);
                if (!change) return;
                latest.current = change.next;
                setDatabase(change.next);
                onDatabaseChange?.(change);
              }
        }
      />
    );
  }
  render(<ControlledDatabase />);
  return new TableViewObject(user);
}

describe("Database", () => {
  it("switches views without exposing edit actions when the updater is omitted", async () => {
    const tableView = renderDatabase({ readOnly: true });
    expect(tableView.rows("Task 1")).toHaveLength(1);
    const settings = await tableView.openViewSettings();
    const properties = await settings.openProperties();
    expect(properties.visibilityButton("Done")).toBeEnabled();
    await tableView.user.keyboard("{Escape}");

    const menu = await ViewsMenuObject.open(tableView.user);
    expect(menu.queryItem("New view")).toBeNull();
    expect(menu.queryItem("New data source")).toBeNull();
    expect(
      within(menu.root).queryByRole("button", { name: "Edit All tasks" }),
    ).toBeNull();

    await tableView.user.click(menu.item("All notes"));

    expect(tableView.rows("Note A")).toHaveLength(1);
    expect(tableView.rows("Task 1")).toHaveLength(0);
  });

  it("filters views by name and keeps keyboard access to creating a view", async () => {
    const onDatabaseChange = vi.fn();
    const tableView = renderDatabase({ onDatabaseChange });
    const menu = await ViewsMenuObject.open(tableView.user);

    await menu.search("notes");
    expect(menu.queryItem("All tasks")).toBeNull();
    expect(menu.item("All notes")).toBeTruthy();

    await tableView.user.clear(menu.searchInput());
    await menu.search("no matching view");
    expect(within(menu.root).getByRole("status")).toHaveTextContent(
      "No results",
    );

    await tableView.user.clear(menu.searchInput());
    await menu.search("New view");
    await tableView.user.keyboard("{ArrowDown}{Enter}");
    await waitFor(() =>
      expect(screen.getByRole("tab", { name: "Table" })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );
    expect(onDatabaseChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        action: expect.objectContaining({
          type: "database.view.create",
        }) as unknown,
      }),
    );
  });

  it("renames a view", async () => {
    const tableView = renderDatabase();
    const menu = await ViewsMenuObject.open(tableView.user);
    await menu.search("tasks");
    const settings = await menu.editView("All tasks");
    expect(settings.item("Duplicate view")).toBeVisible();

    const input = settings.root.querySelector("input")!;
    await tableView.user.clear(input);
    await tableView.user.type(input, "Backlog{Enter}");

    expect(
      await screen.findByRole("tab", { name: "Backlog" }),
    ).toBeInTheDocument();
  });

  it("uses the current layout name after clearing a view name", async () => {
    const tableView = renderDatabase();
    const settings = await tableView.openViewSettings();
    const name = within(settings.root).getByRole("textbox", {
      name: "View name",
    });
    await tableView.user.clear(name);
    await tableView.user.tab();
    expect(screen.getByRole("tab", { name: "Table" })).toBeVisible();

    const layout = await settings.openLayout();
    await layout.selectLayout("List");

    expect(await screen.findByRole("tab", { name: "List" })).toBeVisible();
  });

  it("reports the description change from view settings", async () => {
    const onDatabaseChange = vi.fn();
    const tableView = renderDatabase({ onDatabaseChange });
    const settings = await tableView.openViewSettings();

    await tableView.user.click(
      settings.root.querySelector<HTMLElement>(
        '[aria-label="Add view description"]',
      )!,
    );
    await tableView.user.type(
      within(settings.root).getByPlaceholderText("Add a description..."),
      "Open tasks",
    );
    await tableView.user.tab();

    expect(onDatabaseChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        action: expect.objectContaining({
          type: "database.view.update",
          payload: {
            viewId: "tasks-table",
            previous: { description: undefined },
            next: { description: "Open tasks" },
          },
        }) as unknown,
      }),
    );
  });

  it("renames the active view from its tab menu", async () => {
    const tableView = renderDatabase();
    const menu = await ViewsMenuObject.openTabMenu(tableView.user, "All tasks");

    await tableView.user.click(menu.item("Rename"));
    const input = screen.getByRole("textbox", { name: "View name" });
    await tableView.user.clear(input);
    await tableView.user.type(input, "Backlog{Enter}");

    expect(
      await screen.findByRole("tab", { name: "Backlog" }),
    ).toBeInTheDocument();
    const reopened = await ViewsMenuObject.openTabMenu(
      tableView.user,
      "Backlog",
    );
    expect(reopened.item("Rename")).toBeVisible();
  });

  it("opens the source menu from the active tab menu", async () => {
    const tableView = renderDatabase();
    const menu = await ViewsMenuObject.openTabMenu(tableView.user, "All tasks");

    await tableView.user.click(menu.item(/^Source/));
    const source = await MenuSurfaceObject.findByHeading(
      tableView.user,
      "Source",
    );
    expect(source.heading("Source")).toBeVisible();
  });

  it("links the view to another data source", async () => {
    const tableView = renderDatabase();
    const settings = await tableView.openViewSettings();
    const source = await settings.openPage("Source", "Source");

    await tableView.user.click(source.item("Notes"));

    await waitFor(() => expect(tableView.rows("Note A")).toHaveLength(1));
    expect(screen.getByRole("tab", { name: "All tasks" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      await screen.findByRole("heading", { name: "View Settings" }),
    ).toBeInTheDocument();
  });

  it("links the view to a new data source", async () => {
    const onDatabaseChange = vi.fn();
    const tableView = renderDatabase({ onDatabaseChange });
    const settings = await tableView.openViewSettings();
    const source = await settings.openPage("Source", "Source");

    await tableView.user.type(
      within(source.root).getByRole("searchbox", {
        name: "Search data sources",
      }),
      "no matching source",
    );
    expect(within(source.root).getByRole("status")).toHaveTextContent(
      "No results",
    );
    await tableView.user.click(
      within(source.root).getByLabelText("Clear input"),
    );
    await tableView.user.click(source.item("New data source"));

    await waitFor(() => expect(tableView.rows("Task 1")).toHaveLength(0));
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(onDatabaseChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        action: expect.objectContaining({
          type: "database.source.create",
          payload: expect.objectContaining({
            viewId: "tasks-table",
          }) as unknown,
        }) as unknown,
      }),
    );
    expect(
      await screen.findByRole("heading", { name: "View Settings" }),
    ).toBeInTheDocument();
  });
});

describe("standalone TableView", () => {
  it("shows its own data source as a disabled Source item", async () => {
    const tableView = renderTableView({
      propertySources: { databaseName: "Tasks" },
    });
    const settings = await tableView.openViewSettings();

    expect(settings.item(/Source/)).toHaveAttribute("aria-disabled", "true");
    expect(settings.item(/Source/)).toHaveTextContent("Tasks");
  });

  it("relates rows to another data source of the same database", async () => {
    const onDatabaseChange = vi.fn();
    const tableView = renderDatabase({ onDatabaseChange });
    const settings = await tableView.openViewSettings();
    const properties = await settings.openProperties();
    const types = await properties.openNewProperty();
    await tableView.user.click(types.type("Relation"));
    const relatedTo = await RelatedToMenuObject.find(tableView.user);
    expect(relatedTo.dataSources("Suggested")).toEqual(["Tasks", "Notes"]);

    const newRelation = await relatedTo.choose("Notes");
    await newRelation.add();
    await tableView.clickOutside();
    const relation = (
      onDatabaseChange.mock.lastCall?.[0] as { next: DatabaseState }
    ).next.dataSources[0]!.properties.find(({ name }) => name === "Notes");
    expect(relation?.config).toMatchObject({ databaseId: "notes" });

    await tableView.user.click(
      within(tableView.propertyCell("Task 1", relation!.id)).getByRole(
        "button",
      ),
    );
    await tableView.user.click(
      await screen.findByRole("option", { name: "Note A" }),
    );
    await tableView.clickOutside();

    expect(
      within(tableView.propertyCell("Task 1", relation!.id)).getByText(
        "Note A",
      ),
    ).toBeVisible();
  });

  it("adds the reverse relation to the related data source and keeps links in sync", async () => {
    const onDatabaseChange =
      vi.fn<ResourceChangeHandler<DatabaseState, DatabaseAction>>();
    const tableView = renderDatabase({ onDatabaseChange });
    const settings = await tableView.openViewSettings();
    const properties = await settings.openProperties();
    const types = await properties.openNewProperty();
    await tableView.user.click(types.type("Relation"));
    const relatedTo = await RelatedToMenuObject.find(tableView.user);
    const newRelation = await relatedTo.choose("Notes");
    await tableView.user.click(newRelation.twoWaySwitch());
    await newRelation.add();
    await tableView.clickOutside();
    const latest = () => onDatabaseChange.mock.lastCall![0].next;
    const relation = latest().dataSources[0]!.properties.find(
      ({ name }) => name === "Notes",
    )!;
    const { reciprocalPropertyId } = relation.config as {
      reciprocalPropertyId: string;
    };

    expect(
      latest().dataSources[1]!.properties.find(
        ({ id }) => id === reciprocalPropertyId,
      ),
    ).toMatchObject({
      name: "Tasks",
      type: "relation",
      config: { databaseId: "tasks", reciprocalPropertyId: relation.id },
    });

    const editor = await RelationEditorObject.open(
      tableView,
      "Task 1",
      relation.id,
    );
    await editor.choose("Note A");
    const linked = (): unknown =>
      latest().dataSources[1]!.data[0]!.properties[reciprocalPropertyId]?.value;
    expect(linked()).toEqual([{ id: mockData[0]!.id, name: "" }]);

    await editor.unlink("Note A");
    expect(linked()).toEqual([]);
  });

  it("creates a row in the related data source from the cell editor", async () => {
    const onDatabaseChange =
      vi.fn<ResourceChangeHandler<DatabaseState, DatabaseAction>>();
    const tableView = renderDatabase({ onDatabaseChange });
    const settings = await tableView.openViewSettings();
    const properties = await settings.openProperties();
    const types = await properties.openNewProperty();
    await tableView.user.click(types.type("Relation"));
    const relatedTo = await RelatedToMenuObject.find(tableView.user);
    await (await relatedTo.choose("Notes")).add();
    await tableView.clickOutside();
    const relation =
      onDatabaseChange.mock.lastCall?.[0].next.dataSources[0]!.properties.find(
        ({ name }) => name === "Notes",
      );

    const editor = await RelationEditorObject.open(
      tableView,
      "Task 1",
      relation!.id,
    );
    await editor.create("Note B");

    const { action, next } = onDatabaseChange.mock.calls.find(
      ([{ action }]) => action.type === "database.source.row.create",
    )![0];
    const created = next.dataSources[1]!.data.at(-1);
    expect(action.payload).toMatchObject({
      dataSourceId: "notes",
      rowId: created?.id,
    });
    expect(created?.properties.title?.value).toBe("Note B");
    expect(editor.rows("1 selected")).toEqual(["Note B"]);
  });
});
