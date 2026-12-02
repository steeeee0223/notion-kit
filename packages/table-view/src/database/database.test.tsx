import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent, {
  PointerEventsCheckLevel,
} from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  createTableViewState,
  type DatabaseState,
} from "@notion-kit/table-hook";

import { MenuSurfaceObject } from "@/__tests__/component-objects/menu-surface";
import { renderTableView } from "@/__tests__/component-objects/render-table-view";
import { TableViewObject } from "@/__tests__/component-objects/table-view";
import { ViewsMenuObject } from "@/__tests__/component-objects/views-menu";
import { mockData, mockProperties, mockResizeObserver } from "@/__tests__/mock";

import { Database, type DatabaseComponentProps } from "./database";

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

function renderDatabase(
  props: Pick<DatabaseComponentProps, "onDatabaseChange"> = {},
) {
  const user = userEvent.setup({
    pointerEventsCheck: PointerEventsCheckLevel.Never,
  });
  render(<Database defaultDatabase={createDatabase()} {...props} />);
  return new TableViewObject(user);
}

describe("Database", () => {
  it("shows the rows of the selected view", async () => {
    const tableView = renderDatabase();
    expect(tableView.rows("Task 1")).toHaveLength(1);

    await tableView.user.click(screen.getByRole("tab", { name: "All notes" }));

    expect(tableView.rows("Note A")).toHaveLength(1);
    expect(tableView.rows("Task 1")).toHaveLength(0);
  });

  it("filters views by name and creates a view", async () => {
    const onDatabaseChange = vi.fn();
    const tableView = renderDatabase({ onDatabaseChange });
    const menu = await ViewsMenuObject.open(tableView.user);

    await menu.search("notes");
    expect(menu.queryItem("All tasks")).toBeNull();
    expect(menu.item("All notes")).toBeTruthy();

    await tableView.user.click(menu.item("New view"));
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
    const settings = await menu.editView("All tasks");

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

  it("edits the view name and description in view settings", async () => {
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

    const reopened = await tableView.openViewSettings();
    const name = within(reopened.root).getByRole("textbox", {
      name: "View name",
    });
    await tableView.user.clear(name);
    await tableView.user.type(name, "Backlog");
    await tableView.user.tab();

    expect(
      await screen.findByRole("tab", { name: "Backlog" }),
    ).toBeInTheDocument();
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
  });

  it("opens the source menu from the active tab menu", async () => {
    const tableView = renderDatabase();
    const menu = await ViewsMenuObject.openTabMenu(tableView.user, "All tasks");

    await tableView.user.click(menu.item(/^Source/));
    const source = await MenuSurfaceObject.findByHeading(
      tableView.user,
      "Source",
    );
    await tableView.user.click(source.item("Notes"));

    await waitFor(() => expect(tableView.rows("Note A")).toHaveLength(1));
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
});
