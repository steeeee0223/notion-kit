import { act, fireEvent, render, screen } from "@testing-library/react";
import type { Map as MapLibreMap, MapMouseEvent } from "maplibre-gl";
import { expect, it, vi } from "vitest";

import { MapAddPin } from "../map-controls";
import { MapContext } from "../use-map";

type ClickListener = (event: MapMouseEvent) => void;

function renderAddPin(onAddPin = vi.fn()) {
  const listeners = new Set<ClickListener>();
  const container = document.createElement("div");
  const canvas = document.createElement("canvas");
  container.append(canvas);
  document.body.append(container);
  const map = {
    getCanvas: () => canvas,
    getContainer: () => container,
    on: (_type: string, listener: ClickListener) => listeners.add(listener),
    off: (_type: string, listener: ClickListener) => listeners.delete(listener),
  } as unknown as MapLibreMap;
  render(
    <MapContext value={{ map, isLoaded: true }}>
      <MapAddPin onAddPin={onAddPin} />
    </MapContext>,
    { container },
  );
  const clickMap = (lng: number, lat: number) =>
    act(() => {
      for (const listener of [...listeners])
        listener({ lngLat: { lng, lat } } as MapMouseEvent);
    });
  return { canvas, clickMap, onAddPin };
}

it("MapAddPin_ModeOn_NextMapClickReportsCoordinatesAndEndsMode", () => {
  const { canvas, clickMap, onAddPin } = renderAddPin();

  clickMap(1, 2);
  expect(onAddPin).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Add pin" }));
  expect(canvas.style.cursor).toBe("crosshair");
  clickMap(121.5, 25.03);

  expect(onAddPin).toHaveBeenCalledExactlyOnceWith({ lng: 121.5, lat: 25.03 });
  expect(
    screen
      .getByRole("button", { name: "Add pin" })
      .getAttribute("aria-pressed"),
  ).toBe("false");
  expect(canvas.style.cursor).toBe("");
});

it.each([
  ["Escape", () => fireEvent.keyDown(document, { key: "Escape" })],
  ["OutsidePointer", () => fireEvent.pointerDown(document.body)],
])("MapAddPin_%s_CancelsMode", (_scenario, cancel) => {
  const { clickMap, onAddPin } = renderAddPin();
  fireEvent.click(screen.getByRole("button", { name: "Add pin" }));

  cancel();
  clickMap(1, 2);

  expect(onAddPin).not.toHaveBeenCalled();
  expect(
    screen
      .getByRole("button", { name: "Add pin" })
      .getAttribute("aria-pressed"),
  ).toBe("false");
});
