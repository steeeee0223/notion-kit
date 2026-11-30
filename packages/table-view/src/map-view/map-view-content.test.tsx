import { screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { ColumnDefs, Row } from "@notion-kit/table-hook";

import { MapViewObject } from "@/__tests__/component-objects/map-view";
import {
  renderTableView,
  type TableViewProps,
} from "@/__tests__/component-objects/render-table-view";
import { ADD_PIN_COORDS } from "@/__tests__/map-mock";
import { mockResizeObserver } from "@/__tests__/mock";
import type { DefaultPlugins } from "@/plugins";

mockResizeObserver();
const map = new MapViewObject();
const title = {
  id: "title",
  name: "Name",
  type: "title",
  config: { showIcon: false },
} as const;
const properties = [
  title,
  { id: "place", name: "Place", type: "location", config: undefined },
] satisfies ColumnDefs<DefaultPlugins>;
const taipei = {
  name: "Taipei 101",
  address: "Xinyi, Taipei",
  coordinates: { latitude: 25.0339, longitude: 121.5645 },
};
const data: Row[] = [
  ["Office", taipei],
  ["Remote", { name: "Remote", address: "" }],
  ["Unplaced", null],
].map(([name, place], index) => ({
  id: `row-${index}`,
  createdAt: 0,
  lastEditedAt: 0,
  properties: {
    title: { id: `title-${index}`, value: name },
    place: { id: `place-${index}`, value: place },
  },
}));
const view = {
  layout: "map" as const,
  rowView: "center" as const,
  mapView: { locationPropertyId: "place" },
};

it("MapLayout_NoLocationProperty_CreatesAndSelectsPlaceProperty", async () => {
  const onPropertiesChange =
    vi.fn<NonNullable<TableViewProps["onPropertiesChange"]>>();
  const onViewChange = vi.fn<NonNullable<TableViewProps["onViewChange"]>>();
  renderTableView({
    data: [],
    properties: [title],
    view: { layout: "map" },
    onPropertiesChange,
    onViewChange,
  });

  await map.findReady();

  const created = onPropertiesChange.mock.lastCall?.[0].next.at(-1);
  expect(created).toMatchObject({ name: "Place", type: "location" });
  expect(onViewChange.mock.lastCall?.[0].next.mapView).toEqual({
    locationPropertyId: created?.id,
  });
});

it("MapLayout_LockedWithoutLocationProperty_ShowsHintWithoutCreating", () => {
  const onPropertiesChange = vi.fn();
  renderTableView({
    data: [],
    properties: [title],
    view: { layout: "map", locked: true },
    onPropertiesChange,
  });

  expect(screen.getByTestId("map-view-locked-empty")).toHaveTextContent(
    "Add a Place property to display pins in Map.",
  );
  expect(onPropertiesChange).not.toHaveBeenCalled();
});

it("MapPins_RowsWithCoordinates_PinsThemAndOpensClickedRow", async () => {
  renderTableView({ data, properties, view });
  await map.findReady();

  expect(map.pinNames()).toEqual(["Office"]);
  map.openPin("Office");

  expect(await screen.findByRole("heading", { name: "Office" })).toBeVisible();
});

it("MapAddPin_ReverseGeocodedPlace_CreatesNamedRowAndOpensIt", async () => {
  const onDataChange = vi.fn<NonNullable<TableViewProps["onDataChange"]>>();
  const reverseGeocode = vi.fn().mockResolvedValue(taipei);
  renderTableView({
    data: [],
    properties,
    view,
    onDataChange,
    propertySources: { reverseGeocode },
  });
  await map.findReady();

  map.addPin();

  expect(
    await screen.findByRole("heading", { name: "Taipei 101" }),
  ).toBeVisible();
  const coordinates = {
    latitude: ADD_PIN_COORDS.lat,
    longitude: ADD_PIN_COORDS.lng,
  };
  expect(reverseGeocode).toHaveBeenCalledWith(
    coordinates,
    expect.any(AbortSignal),
  );
  expect(onDataChange.mock.lastCall?.[0].next[0]?.properties).toMatchObject({
    title: { value: "Taipei 101" },
    place: { value: { ...taipei, coordinates } },
  });
});

it("MapAddPin_LockedView_HidesControl", async () => {
  renderTableView({ data, properties, view: { ...view, locked: true } });
  await map.findReady();

  expect(map.queryAddPin()).not.toBeInTheDocument();
});
