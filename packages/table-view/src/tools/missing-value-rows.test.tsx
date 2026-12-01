import { screen } from "@testing-library/react";
import { expect, it } from "vitest";

import type { ColumnDefs, Row, TableViewState } from "@notion-kit/table-hook";

import { MissingValueRowsObject } from "@/__tests__/component-objects/missing-value-rows";
import { renderTableView } from "@/__tests__/component-objects/render-table-view";
import { mockResizeObserver } from "@/__tests__/mock";
import type { DefaultPlugins } from "@/plugins";

mockResizeObserver();
const properties = [
  { id: "title", name: "Name", type: "title", config: { showIcon: false } },
  { id: "place", name: "Place", type: "location", config: undefined },
  {
    id: "due",
    name: "Due",
    type: "date",
    config: { dateFormat: "full", timeFormat: "24-hour", tz: "UTC" },
  },
] satisfies ColumnDefs<DefaultPlugins>;
const data: Row[] = [
  {
    name: "Office",
    place: {
      name: "Taipei 101",
      address: "",
      coordinates: { latitude: 25.03, longitude: 121.56 },
    },
    due: { start: Date.parse("2026-09-16T00:00:00Z") },
  },
  { name: "Remote", place: { name: "Remote", address: "" } },
  { name: "Inbox", place: null, icon: { type: "emoji", src: "📥" } as const },
].map(({ name, place, due, icon }, index) => ({
  id: `row-${index}`,
  icon,
  createdAt: 0,
  lastEditedAt: 0,
  properties: {
    title: { id: `title-${index}`, value: name },
    place: { id: `place-${index}`, value: place },
    due: { id: `due-${index}`, value: due ?? {} },
  },
}));
const mapView: Partial<TableViewState> = {
  layout: "map",
  rowView: "center",
  mapView: { locationPropertyId: "place" },
};

it("MissingValueRows_MapRowsWithoutCoordinates_ListsAndOpensSelectedRow", async () => {
  const tableView = renderTableView({ data, properties, view: mapView });
  const missing = new MissingValueRowsObject(tableView.user);

  expect(missing.trigger()).toHaveTextContent("No place (2)");
  const search = await missing.open();
  expect(missing.rowNames()).toEqual(["Remote", "📥Inbox"]);
  await tableView.user.type(search, "inb");
  expect(missing.rowNames()).toEqual(["📥Inbox"]);
  await missing.select("Inbox");

  expect(await screen.findByRole("heading", { name: "Inbox" })).toBeVisible();
});

it.each(["calendar", "timeline"] as const)(
  "MissingValueRows_%sRowsWithoutDate_CountsNoDate",
  (layout) => {
    const tableView = renderTableView({
      data,
      properties,
      view: { layout, dateView: { datePropertyId: "due", range: "monthly" } },
    });

    expect(
      new MissingValueRowsObject(tableView.user).trigger(),
    ).toHaveTextContent("No date (2)");
  },
);

it.each([
  ["TableLayout", data, { layout: "table" }],
  ["AllRowsPinned", data.slice(0, 1), mapView],
] as const)("MissingValueRows_%s_HidesButton", (_scenario, rows, view) => {
  const tableView = renderTableView({ data: [...rows], properties, view });

  expect(
    new MissingValueRowsObject(tableView.user).queryTrigger(),
  ).not.toBeInTheDocument();
});
