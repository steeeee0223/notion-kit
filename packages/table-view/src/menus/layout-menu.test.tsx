import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { ColumnDefs } from "@notion-kit/table-hook";

import type { DefaultPlugins } from "@/plugins";

import { renderTableView } from "../__tests__/component-objects/render-table-view";
import { TableViewObject } from "../__tests__/component-objects/table-view";
import { mockResizeObserver } from "../__tests__/mock";
import { TableView } from "../table-contexts";

mockResizeObserver();

async function openLayoutMenu() {
  const tableView = renderTableView();
  const settings = await tableView.openViewSettings();
  return settings.openLayout();
}

describe("LayoutMenu", () => {
  it("LayoutMenu_DefaultLayout_SelectsTable", async () => {
    const layout = await openLayoutMenu();
    expect(layout.layoutButton("Table")).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("LayoutMenu_ListSelection_SelectsList", async () => {
    const layout = await openLayoutMenu();
    await layout.selectLayout("List");
    expect(layout.layoutButton("List")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(layout.layoutButton("Table")).toHaveAttribute(
      "aria-selected",
      "false",
    );
  });

  it("LayoutMenu_BoardSelection_SelectsBoard", async () => {
    const layout = await openLayoutMenu();
    await layout.selectLayout("Board");
    expect(layout.layoutButton("Board")).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("LayoutMenu_TimelineSelection_EnablesAndSelectsTimeline", async () => {
    const layout = await openLayoutMenu();

    expect(layout.layoutButton("Timeline")).toBeEnabled();
    await layout.selectLayout("Timeline");
    expect(layout.layoutButton("Timeline")).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it.each(["Calendar", "Map"] as const)(
    "LayoutMenu_%sSelection_EnablesAndSelectsLayout",
    async (name) => {
      const layout = await openLayoutMenu();
      expect(layout.layoutButton(name)).toBeEnabled();
      await layout.selectLayout(name);
      expect(layout.layoutButton(name)).toHaveAttribute(
        "aria-selected",
        "true",
      );
    },
  );

  it.each(["timeline", "calendar"] as const)(
    "LayoutMenu_%sDateSelector_ListsOnlyUsableDateProperties",
    async (selectedLayout) => {
      const layout = await openDateLayoutMenu(selectedLayout);

      await layout.openDatePropertyOptions();

      expect(layout.datePropertyOption("Due")).toBeChecked();
      expect(layout.datePropertyOption("Later")).not.toBeChecked();
      expect(
        layout.queryDatePropertyOption("Hidden date"),
      ).not.toBeInTheDocument();
      expect(
        layout.queryDatePropertyOption("Deleted date"),
      ).not.toBeInTheDocument();
      expect(layout.queryDatePropertyOption("Name")).not.toBeInTheDocument();
    },
  );

  it("LayoutMenu_StaleTimelineDateProperty_ShowsAndSelectsFirstUsableDate", async () => {
    const tableView = new TableViewObject(userEvent.setup());
    render(
      <TableView
        data={[]}
        properties={timelineProperties}
        view={{
          layout: "timeline",
          dateView: { range: "monthly", datePropertyId: "hidden" },
        }}
        onViewChange={vi.fn()}
      />,
    );
    const layout = await (await tableView.openViewSettings()).openLayout();

    expect(layout.datePropertyTrigger()).toHaveTextContent("Due");
    await layout.openDatePropertyOptions();
    expect(layout.datePropertyOption("Due")).toBeChecked();
  });

  it.each(["timeline", "calendar"] as const)(
    "LayoutMenu_%sDateSelection_PersistsChosenProperty",
    async (selectedLayout) => {
      const onViewChange = vi.fn();
      const layout = await openDateLayoutMenu(selectedLayout, onViewChange);

      await layout.selectDateProperty("Later");

      expect(onViewChange).toHaveBeenCalledTimes(1);
      expect(onViewChange.mock.calls[0]?.[0]).toMatchObject({
        action: {
          type: "view.date_view_property.change",
          payload: {
            previousDatePropertyId: "due",
            nextDatePropertyId: "later",
          },
        },
      });
    },
  );

  it("LayoutMenu_LockedCalendar_DisablesPersistentLayoutSettings", async () => {
    const onViewChange = vi.fn();
    const tableView = renderTableView({
      data: [],
      properties: timelineProperties,
      view: {
        layout: "calendar",
        locked: true,
        dateView: { datePropertyId: "due" },
      },
      onViewChange,
    });
    const layout = await (await tableView.openViewSettings()).openLayout();
    expect(layout.layoutButton("Timeline")).toBeDisabled();
    expect(layout.datePropertyTrigger()).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(layout.rowViewTrigger()).toHaveAttribute("aria-disabled", "true");
    expect(onViewChange).not.toHaveBeenCalled();
  });

  it("LayoutMenu_BoardGroupBy_ListsGroupablePropertiesAndRegroups", async () => {
    const tableView = renderTableView({
      data: [],
      properties: boardProperties,
      view: { layout: "board" },
    });
    const settings = await tableView.openViewSettings();
    const grouping = await settings.openSelectGrouping();
    await grouping.select("Done");
    await tableView.clickOutside();
    const layout = await (await tableView.openViewSettings()).openLayout();

    expect(layout.propertyTrigger("Group by")).toHaveTextContent("Done");
    await layout.openSubmenu(layout.propertyTrigger("Group by"), "Done");
    expect(
      layout.queryDatePropertyOption("Hidden flag"),
    ).not.toBeInTheDocument();
    expect(layout.queryDatePropertyOption("Place")).not.toBeInTheDocument();
    fireEvent.click(layout.datePropertyOption("Flag"));

    await waitFor(() =>
      expect(layout.propertyTrigger("Group by")).toHaveTextContent("Flag"),
    );
    expect(layout.datePropertyOption("Flag")).toBeChecked();
  });

  it.each([
    { selectedLayout: "timeline", options: ["Day", "Month", "Quarter"] },
    { selectedLayout: "calendar", options: ["Month", "Week", "Day"] },
  ] as const)(
    "LayoutMenu_$selectedLayoutRange_ListsLayoutRangesAndPersistsSelection",
    async ({ selectedLayout, options }) => {
      const onViewChange = vi.fn();
      const layout = await openDateLayoutMenu(selectedLayout, onViewChange);

      expect(layout.rangeTrigger()).toHaveTextContent("Month");
      await layout.openSubmenu(layout.rangeTrigger(), "Month");
      expect(
        screen.getAllByRole("menuitemradio").map((item) => item.textContent),
      ).toEqual(options);
      fireEvent.click(layout.datePropertyOption("Day"));

      await waitFor(() =>
        expect(layout.rangeTrigger()).toHaveTextContent("Day"),
      );
      expect(onViewChange.mock.calls.at(-1)?.[0]).toMatchObject({
        action: {
          type: "view.date_view_range.change",
          payload: { previousRange: "monthly", nextRange: "daily" },
        },
      });
    },
  );

  it.each([
    { selectedLayout: "timeline", createdName: "Timeline" },
    { selectedLayout: "calendar", createdName: "Date" },
  ] as const)(
    "LayoutMenu_$selectedLayoutWithoutDateProperty_ShowsAutoCreatedDateProperty",
    async ({ selectedLayout, createdName }) => {
      const tableView = renderTableView({
        data: [],
        properties: timelineProperties.slice(0, 1),
        view: { layout: selectedLayout },
      });
      const layout = await (await tableView.openViewSettings()).openLayout();

      expect(layout.datePropertyTrigger()).toHaveTextContent(createdName);
    },
  );

  it("LayoutMenu_LockedCalendarWithoutDateProperty_ShowsDisabledNone", async () => {
    const tableView = renderTableView({
      data: [],
      properties: timelineProperties.slice(0, 1),
      view: { layout: "calendar", locked: true },
    });
    const layout = await (await tableView.openViewSettings()).openLayout();

    expect(layout.datePropertyTrigger()).toHaveTextContent("None");
    expect(layout.datePropertyTrigger()).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("LayoutMenu_MapBy_ListsUsableLocationsAndPersistsSelection", async () => {
    const onViewChange = vi.fn();
    const tableView = renderTableView({
      data: [],
      properties: mapProperties,
      view: { layout: "map", mapView: { locationPropertyId: "place" } },
      onViewChange,
    });
    const layout = await (await tableView.openViewSettings()).openLayout();

    expect(layout.layoutButton("Map")).toHaveAttribute("aria-selected", "true");
    expect(layout.propertyTrigger("Map by")).toHaveTextContent("Place");
    await layout.openSubmenu(layout.propertyTrigger("Map by"), "Place");
    expect(layout.datePropertyOption("Place")).toBeChecked();
    expect(
      layout.queryDatePropertyOption("Hidden place"),
    ).not.toBeInTheDocument();
    expect(layout.queryDatePropertyOption("Name")).not.toBeInTheDocument();
    fireEvent.click(layout.datePropertyOption("Office"));

    expect(onViewChange.mock.calls.at(-1)?.[0]).toMatchObject({
      action: {
        type: "view.map_view_property.change",
        payload: {
          previousLocationPropertyId: "place",
          nextLocationPropertyId: "office",
        },
      },
    });
  });

  it("LayoutMenu_LockedMapWithoutLocationProperty_ShowsDisabledNone", async () => {
    const tableView = renderTableView({
      data: [],
      properties: timelineProperties.slice(0, 1),
      view: { layout: "map", locked: true },
    });
    const layout = await (await tableView.openViewSettings()).openLayout();

    expect(layout.propertyTrigger("Map by")).toHaveTextContent("None");
    expect(layout.propertyTrigger("Map by")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("LayoutMenu_RowViewHover_OpensCheckedSidePeek", async () => {
    const layout = await openLayoutMenu();
    expect(layout.rowViewTrigger()).toHaveTextContent("Side peek");
    expect(layout.queryRowViewOption("Side peek")).not.toBeInTheDocument();
    await layout.openRowViewOptions();
    expect(layout.rowViewOption("Side peek")).toBeChecked();
  });

  it("LayoutMenu_RowViewSelection_StaysOpenAndChecksSelection", async () => {
    const layout = await openLayoutMenu();
    await layout.selectRowView("Center peek");
    expect(layout.heading()).toBeVisible();
    expect(layout.rowViewTrigger()).toHaveTextContent("Center peek");
  });

  it("LayoutMenu_SelectedRowView_DoesNotEmitChange", async () => {
    const onViewChange = vi.fn();
    const tableView = renderTableView({ onViewChange });
    const settings = await tableView.openViewSettings();
    const layout = await settings.openLayout();

    await layout.selectRowView("Side peek");

    expect(onViewChange).not.toHaveBeenCalled();
  });

  it("LayoutMenu_BackNavigation_ReturnsToViewSettings", async () => {
    const layout = await openLayoutMenu();
    const settings = await layout.backToViewSettings();
    expect(settings.heading("View Settings")).toBeVisible();
  });
});

const timelineProperties = [
  {
    id: "name",
    name: "Name",
    type: "text",
    config: undefined,
  },
  {
    id: "due",
    name: "Due",
    type: "date",
    config: { dateFormat: "full", timeFormat: "24-hour", tz: "UTC" },
  },
  {
    id: "later",
    name: "Later",
    type: "date",
    config: { dateFormat: "full", timeFormat: "24-hour", tz: "UTC" },
  },
  {
    id: "hidden",
    name: "Hidden date",
    type: "date",
    hidden: true,
    config: { dateFormat: "full", timeFormat: "24-hour", tz: "UTC" },
  },
  {
    id: "deleted",
    name: "Deleted date",
    type: "date",
    isDeleted: true,
    config: { dateFormat: "full", timeFormat: "24-hour", tz: "UTC" },
  },
] satisfies ColumnDefs<DefaultPlugins>;

const boardProperties = [
  { id: "name", name: "Name", type: "text", config: undefined },
  { id: "done", name: "Done", type: "checkbox", config: undefined },
  { id: "flag", name: "Flag", type: "checkbox", config: undefined },
  {
    id: "hidden-flag",
    name: "Hidden flag",
    type: "checkbox",
    hidden: true,
    config: undefined,
  },
  { id: "place", name: "Place", type: "location", config: undefined },
] satisfies ColumnDefs<DefaultPlugins>;

const mapProperties = [
  { id: "name", name: "Name", type: "title", config: { showIcon: true } },
  { id: "place", name: "Place", type: "location", config: undefined },
  { id: "office", name: "Office", type: "location", config: undefined },
  {
    id: "hidden-place",
    name: "Hidden place",
    type: "location",
    hidden: true,
    config: undefined,
  },
] satisfies ColumnDefs<DefaultPlugins>;

async function openDateLayoutMenu(
  selectedLayout: "timeline" | "calendar",
  onViewChange = vi.fn(),
  datePropertyId = "due",
) {
  const tableView = renderTableView({
    properties: timelineProperties,
    data: [],
    view: {
      layout: selectedLayout,
      dateView: { range: "monthly", datePropertyId },
    },
    onViewChange,
  });
  const settings = await tableView.openViewSettings();
  return settings.openLayout();
}
