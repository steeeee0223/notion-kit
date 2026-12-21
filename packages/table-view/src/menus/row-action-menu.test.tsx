/**
 * Row Action Menu Tests
 * Tests for the row action menu functionality
 */

import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { DropdownMenu, DropdownMenuFilter } from "@notion-kit/ui/primitives";

import { EditLogDialogObject } from "@/__tests__/component-objects/edit-log-dialog";
import {
  renderTableView,
  type TableViewProps,
} from "@/__tests__/component-objects/render-table-view";
import { RowActionsObject } from "@/__tests__/component-objects/row-actions";
import { mockData, mockProperties, mockResizeObserver } from "@/__tests__/mock";

import { RowActionMenu } from "./row-action-menu";

mockResizeObserver();

const anyString: unknown = expect.any(String);

function lastAction(callback: { mock: { lastCall: unknown[] | undefined } }) {
  return (
    callback.mock.lastCall?.[0] as
      { action: { id: unknown; payload: Record<string, unknown> } } | undefined
  )?.action;
}

const getAnimationsDescriptor = Object.getOwnPropertyDescriptor(
  Element.prototype,
  "getAnimations",
);

beforeAll(() => {
  if (getAnimationsDescriptor) return;
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    value: () => [],
  });
});

afterAll(() => {
  if (getAnimationsDescriptor) return;
  delete (Element.prototype as { getAnimations?: () => Animation[] })
    .getAnimations;
});

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify({}), {
        headers: { "Content-Type": "application/json" },
      }),
    ),
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function openRowActionMenu(props: Partial<TableViewProps> = {}) {
  const tableView = renderTableView({
    getRowUrl: (rowId) => `/${rowId}`,
    ...props,
  });
  const menu = await tableView.openRowActions("Task 1");
  expect(menu.root).toBeInTheDocument();
  return { tableView, menu };
}

describe("RowActionMenu", () => {
  it.each([
    ["duplicate", "{Meta>}d{/Meta}"],
    ["delete", "{Meta>}{Backspace}{/Meta}"],
    ["new tab", "{Meta>}{Shift>}{Enter}{/Shift}{/Meta}"],
  ])(
    "RowActionMenu_%sShortcut_OnlyHandlesItsOwnSearchInput",
    async (action, keys) => {
      const onDataChange = vi.fn();
      const open = vi.spyOn(window, "open").mockImplementation(() => null);
      const tableView = renderTableView({
        onDataChange,
        getRowUrl: (id) => `/${id}`,
        children: (
          <>
            <DropdownMenuFilter>
              <DropdownMenu defaultOpen>
                <section aria-label="First row actions">
                  <RowActionMenu rowId="row1" />
                </section>
              </DropdownMenu>
            </DropdownMenuFilter>
            <DropdownMenuFilter>
              <DropdownMenu defaultOpen>
                <section aria-label="Second row actions">
                  <RowActionMenu rowId="row3" />
                </section>
              </DropdownMenu>
            </DropdownMenuFilter>
          </>
        ),
      });
      const activeMenu = new RowActionsObject(
        tableView,
        screen.getByRole("region", { name: "Second row actions" }),
      );
      activeMenu.searchInput().focus();

      await activeMenu.press(keys);

      if (action === "new tab") {
        expect(open).toHaveBeenCalledExactlyOnceWith(
          "/row3",
          "_blank",
          "noopener,noreferrer",
        );
        expect(onDataChange).not.toHaveBeenCalled();
      } else {
        expect(onDataChange).toHaveBeenCalledOnce();
        expect(lastAction(onDataChange)).toMatchObject({
          type:
            action === "duplicate" ? "data.row.duplicate" : "data.row.delete",
          payload:
            action === "duplicate"
              ? { sourceRowId: "row3" }
              : { rowIds: ["row3"] },
        });
      }
    },
  );

  it.each([
    [false, false],
    [true, false],
    [false, true],
    [true, true],
  ])(
    "RowActionMenu_TableCapability=%s_RowCapability=%s_ShowsOnlyRowEntry",
    async (table, row) => {
      const fetchTableEditLogs = vi
        .fn()
        .mockResolvedValue({ items: [], nextCursor: null });
      const fetchRowEditLogs = vi
        .fn()
        .mockResolvedValue({ items: [], nextCursor: null });
      const { menu } = await openRowActionMenu({
        fetchTableEditLogs: table ? fetchTableEditLogs : undefined,
        fetchRowEditLogs: row ? fetchRowEditLogs : undefined,
      });

      expect(Boolean(menu.queryOption("Edit log"))).toBe(row);
      expect(fetchTableEditLogs).not.toHaveBeenCalled();
      expect(fetchRowEditLogs).not.toHaveBeenCalled();
    },
  );

  it("RowActionMenu_EditLog_RequestsSelectedRowAndDisablesMutationShortcuts", async () => {
    const onDataChange = vi.fn();
    const fetchRowEditLogs = vi
      .fn()
      .mockResolvedValue({ items: [], nextCursor: null });
    const { menu, tableView } = await openRowActionMenu({
      fetchRowEditLogs,
      onDataChange,
      properties: mockProperties,
    });

    await menu.openEditLog();

    const dialog = await EditLogDialogObject.find(tableView.user);
    await menu.waitUntilClosed();
    expect(fetchRowEditLogs).toHaveBeenCalledWith(
      expect.objectContaining({ rowId: "row1" }),
    );
    dialog.closeButton().focus();
    await tableView.user.keyboard("{Meta>}d{/Meta}{Backspace}");
    expect(onDataChange).not.toHaveBeenCalled();
  });

  it("RowActionMenu_Search_FiltersActions", async () => {
    // Arrange
    const { menu } = await openRowActionMenu();

    // Act
    await menu.search("duplicate");

    // Assert
    expect(menu.option(/duplicate/i)).toBeInTheDocument();
    expect(menu.queryOption(/copy link/i)).not.toBeInTheDocument();
  });

  it("RowActionMenu_CopyLink_CopiesRowUrl", async () => {
    // Arrange
    const { menu, tableView } = await openRowActionMenu();

    // Act
    await tableView.user.click(menu.option(/copy link/i));

    // Assert
    const url = await navigator.clipboard.readText();
    expect(url.endsWith("/row1")).toBeTruthy();
  });

  it("RowActionMenu_Duplicate_CreatesExactRowResource", async () => {
    // Arrange
    const onDataChange = vi.fn();
    const { menu } = await openRowActionMenu({ onDataChange });

    // Act
    menu.choose(/duplicate/i);

    // Assert
    await menu.waitForRowCount("Task 1", 2);
    const action = lastAction(onDataChange);
    expect(action).toEqual({
      id: anyString,
      type: "data.row.duplicate",
      payload: {
        sourceRowId: "row1",
        rowId: anyString,
        nextPosition: 1,
      },
    });
  });

  it("RowActionMenu_MetaD_DuplicatesExactRowResourceWhileSearching", async () => {
    // Arrange
    const onDataChange = vi.fn();
    const { menu } = await openRowActionMenu({ onDataChange });

    // Act
    menu.searchInput().focus();
    await menu.press("{Meta>}d{/Meta}");

    // Assert
    await menu.waitForRowCount("Task 1", 2);
    expect(lastAction(onDataChange)).toEqual({
      id: anyString,
      type: "data.row.duplicate",
      payload: {
        sourceRowId: "row1",
        rowId: anyString,
        nextPosition: 1,
      },
    });
  });

  it("RowActionMenu_Delete_RemovesExactRowResource", async () => {
    // Arrange
    const onDataChange = vi.fn();
    const { menu } = await openRowActionMenu({ onDataChange });

    // Act
    menu.choose(/delete/i);

    // Assert
    await menu.waitForRowRemoved("Task 1");
    expect(lastAction(onDataChange)).toEqual({
      id: anyString,
      type: "data.row.delete",
      payload: {
        rowIds: ["row1"],
        previousPositions: [{ rowId: "row1", index: 0 }],
      },
    });
  });

  it("RowActionMenu_MetaBackspaceWhileSearching_RemovesExactRowResource", async () => {
    const onDataChange = vi.fn();
    const { menu } = await openRowActionMenu({ onDataChange });
    expect(menu.shortcutFor("Delete", "⌘Del")).toBeVisible();

    await menu.search("delete");
    await menu.press("{Meta>}{Backspace}{/Meta}");

    await menu.waitForRowRemoved("Task 1");
    expect(lastAction(onDataChange)).toEqual({
      id: anyString,
      type: "data.row.delete",
      payload: {
        rowIds: ["row1"],
        previousPositions: [{ rowId: "row1", index: 0 }],
      },
    });
  });

  it.each(["delete", ""])(
    "RowActionMenu_BackspaceWithQuery=%s_EditsSearchWithoutDeletingRow",
    async (query) => {
      const onDataChange = vi.fn();
      const { menu, tableView } = await openRowActionMenu({ onDataChange });

      if (query) await menu.search(query);
      menu.searchInput().focus();
      await menu.press("{Backspace}");

      expect(menu.searchInput()).toHaveValue(query.slice(0, -1));
      expect(tableView.row("Task 1")).toBeInTheDocument();
      expect(onDataChange).not.toHaveBeenCalled();
    },
  );

  it("RowActionMenu_MetaShiftEnter_OpensConfiguredRowInNewTab", async () => {
    // Arrange
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const { menu } = await openRowActionMenu();

    // Act
    menu.searchInput().focus();
    await menu.press("{Meta>}{Shift>}{Enter}{/Shift}{/Meta}");

    // Assert
    expect(open).toHaveBeenCalledWith("/row1", "_blank", "noopener,noreferrer");
  });

  it("RowActionMenu_UrlIconUpload_UpdatesExactRowIconResource", async () => {
    // Arrange
    const onDataChange = vi.fn();
    const { menu } = await openRowActionMenu({
      properties: mockProperties,
      onDataChange,
    });

    // Act
    menu.choose("Edit icon");
    await screen.findByRole("tab", { name: "Upload" });
    await screen
      .findByRole("tab", { name: "Upload" })
      .then((tab) => fireEvent.click(tab));
    const url = screen.getByPlaceholderText("Paste an image link...");
    fireEvent.change(url, {
      target: { value: "https://example.com/task.png" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    // Assert
    await waitFor(() => expect(onDataChange).toHaveBeenCalledOnce());
    expect(lastAction(onDataChange)).toEqual({
      id: anyString,
      type: "data.row.update",
      payload: {
        rowId: "row1",
        previous: { icon: undefined },
        next: { icon: { type: "url", src: "https://example.com/task.png" } },
      },
    });
  });

  it("RowActionMenu_IconMenu_RendersWithoutReactKeyWarning", async () => {
    const error = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const { menu } = await openRowActionMenu({ properties: mockProperties });

    menu.choose("Edit icon");
    await screen.findByRole("tab", { name: "Upload" });

    expect(
      error.mock.calls.some(
        ([message]) =>
          typeof message === "string" && message.includes('unique "key" prop'),
      ),
    ).toBe(false);
  });

  it("RowActionMenu_FileIconUpload_UpdatesRowIconResource", async () => {
    // Arrange
    const file = new File(["image"], "task.png", { type: "image/png" });
    // Vitest cannot read jsdom 31's Blob bytes when creating object URLs.
    const createObjectURL = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:task");
    const onDataChange = vi.fn();
    const { menu, tableView } = await openRowActionMenu({
      properties: mockProperties,
      onDataChange,
    });

    // Act
    menu.choose("Edit icon");
    fireEvent.click(await screen.findByRole("tab", { name: "Upload" }));
    const input =
      document.querySelector<HTMLInputElement>('input[type="file"]');
    await tableView.user.upload(input!, file);
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    // Assert
    await waitFor(() => expect(onDataChange).toHaveBeenCalledOnce());
    expect(createObjectURL).toHaveBeenCalledWith(file);
    expect(lastAction(onDataChange)).toEqual({
      id: anyString,
      type: "data.row.update",
      payload: {
        rowId: "row1",
        previous: { icon: undefined },
        next: { icon: { type: "url", src: "blob:task" } },
      },
    });
  });

  it("RowActionMenu_RemoveIcon_ClearsExactRowIconResource", async () => {
    // Arrange
    const onDataChange = vi.fn();
    const { menu } = await openRowActionMenu({
      data: [
        {
          ...mockData[0]!,
          icon: { type: "emoji", src: "✅" },
        },
        ...mockData.slice(1),
      ],
      properties: mockProperties,
      onDataChange,
    });

    // Act
    menu.choose("Edit icon");
    fireEvent.click(await screen.findByRole("button", { name: "Remove" }));

    // Assert
    await waitFor(() => expect(onDataChange).toHaveBeenCalledOnce());
    expect(lastAction(onDataChange)).toEqual({
      id: anyString,
      type: "data.row.update",
      payload: {
        rowId: "row1",
        previous: { icon: { type: "emoji", src: "✅" } },
        next: { icon: undefined },
      },
    });
  });

  it("RowActionMenu_LockedView_HidesMutationControlsWithoutDataChange", () => {
    // Arrange
    const onDataChange = vi.fn();
    const tableView = renderTableView({ view: { locked: true }, onDataChange });

    // Act
    const row = tableView.row("Task 1");

    // Assert
    expect(
      within(row).queryByRole("button", { name: "Row actions" }),
    ).not.toBeInTheDocument();
    expect(onDataChange).not.toHaveBeenCalled();
  });
});
