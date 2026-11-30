import { useEffect, useRef, useState } from "react";

import {
  Map,
  MapAddPin,
  MapControlGroup,
  MapControls,
  MapMarker,
  MapMarkerContent,
  MapMarkerTooltip,
  useMap,
} from "@notion-kit/map";
import type { ColumnInfo, TableViewState } from "@notion-kit/table-hook";
import { locationLabel } from "@notion-kit/table-hook/plugins";

import { getCalendarRows } from "@/calendar-view/calendar-adapter";
import { Table } from "@/common";
import { useAddRowAndOpen } from "@/common/use-add-row-and-open";
import {
  useViewProperty,
  type ViewPropertyResources,
} from "@/common/use-view-property";
import { useTableViewCtx } from "@/table-contexts";

import { toMapPlace } from "./map-adapter";

interface MapViewResources extends ViewPropertyResources {
  mapView: NonNullable<TableViewState["mapView"]>;
}

interface MapPin {
  id: string;
  title: string;
  address: string;
  latitude: number;
  longitude: number;
}

export function MapViewContent() {
  const { table } = useTableViewCtx();
  return (
    <table.Subscribe
      selector={(state) => ({
        columnOrder: state.columnOrder,
        columnsInfo: state.columnsInfo,
        locked: Boolean(state.tableGlobal.locked),
        mapView: state.tableGlobal.mapView!,
        sorting: state.sorting,
        grouping: state.grouping,
        groupingState: state.groupingState,
        globalFilter: state.globalFilter as unknown,
        columnFilters: state.columnFilters,
        filters: state.tableGlobal.filters,
      })}
    >
      {(resources) => <MapViewContentInner resources={resources} />}
    </table.Subscribe>
  );
}

function MapViewContentInner({ resources }: { resources: MapViewResources }) {
  const { table } = useTableViewCtx();
  const resolution = useViewProperty(resources, {
    type: "location",
    persistedId: resources.mapView.locationPropertyId,
    setProperty: table.setMapViewLocationProperty,
    name: "Place",
  });
  if (resolution.status === "pending")
    return <Table.Content data-testid="map-view-pending" aria-busy="true" />;
  if (resolution.status === "locked-empty")
    return (
      <Table.Content
        data-testid="map-view-locked-empty"
        className="py-8 text-sm text-secondary"
      >
        Add a Place property to display pins in Map.
      </Table.Content>
    );
  return (
    <MapViewReady
      property={resolution.property}
      titleId={resources.columnOrder.find(
        (id) => resources.columnsInfo[id]?.type === "title",
      )}
      locked={resources.locked}
    />
  );
}

function MapViewReady({
  property,
  titleId,
  locked,
}: {
  property: ColumnInfo;
  titleId: string | undefined;
  locked: boolean;
}) {
  const { table, propertySources } = useTableViewCtx();
  const addRowAndOpen = useAddRowAndOpen();
  const request = useRef<AbortController>(null);
  useEffect(() => () => request.current?.abort(), []);

  const pins = getCalendarRows(table.getSortedRowModel().rows).flatMap(
    (row): MapPin[] => {
      const place = toMapPlace(row.original, property.id);
      if (!place) return [];
      const title = titleId
        ? String(row.original.properties[titleId]?.value ?? "")
        : "";
      return [
        {
          id: row.id,
          title: title || "New page",
          address: locationLabel(place),
          ...place.coordinates,
        },
      ];
    },
  );

  const addPin = async ({ lng, lat }: { lng: number; lat: number }) => {
    const coordinates = { latitude: lat, longitude: lng };
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const found = await propertySources
      ?.reverseGeocode?.(coordinates, controller.signal)
      .catch(() => null);
    if (controller.signal.aborted) return;
    const name = found?.name ?? "";
    const address = found?.address ?? "";
    addRowAndOpen({
      [property.id]: { name, address, coordinates },
      ...(titleId && (name || address) ? { [titleId]: name || address } : {}),
    });
  };

  return (
    <Table.Content
      role="region"
      aria-label="Map"
      data-testid="map-view-ready"
      data-property-id={property.id}
      className="min-w-0 max-md:px-4"
    >
      <div className="h-100 overflow-hidden rounded-md">
        <Map
          viewport={{ center: [-100, 40], zoom: 3.5 }}
          maxZoom={16}
          maxPitch={0}
        >
          <FitPins pins={pins} />
          {pins.map((pin) => (
            <MapMarker
              key={pin.id}
              longitude={pin.longitude}
              latitude={pin.latitude}
              anchor="bottom"
              onClick={() => table.openRow(pin.id)}
            >
              <MapMarkerContent>
                <MapPinIcon title={pin.title} />
              </MapMarkerContent>
              <MapMarkerTooltip offset={30}>
                <div className="font-medium">{pin.title}</div>
                {pin.address && (
                  <div className="text-xs opacity-70">{pin.address}</div>
                )}
              </MapMarkerTooltip>
            </MapMarker>
          ))}
          {!locked && (
            <MapControls position="top-right">
              <MapControlGroup>
                <MapAddPin onAddPin={(coords) => void addPin(coords)} />
              </MapControlGroup>
            </MapControls>
          )}
        </Map>
      </div>
    </Table.Content>
  );
}

/** Fits the map to the pins until the user moves the map. */
function FitPins({ pins }: { pins: MapPin[] }) {
  const { map, isLoaded } = useMap();
  const [moved, setMoved] = useState(false);
  const lngs = pins.map((pin) => pin.longitude);
  const lats = pins.map((pin) => pin.latitude);
  const [west, south, east, north] = [
    Math.min(...lngs),
    Math.min(...lats),
    Math.max(...lngs),
    Math.max(...lats),
  ];

  useEffect(() => {
    if (!map) return;
    const handleMoveStart = (event: { originalEvent?: unknown }) => {
      if (event.originalEvent) setMoved(true);
    };
    map.on("movestart", handleMoveStart);
    return () => {
      map.off("movestart", handleMoveStart);
    };
  }, [map]);

  useEffect(() => {
    // `Math.min()` of no pins is Infinity.
    if (!map || !isLoaded || moved || !Number.isFinite(west)) return;
    map.fitBounds(
      [
        [west, south],
        [east, north],
      ],
      { padding: 25, animate: false },
    );
  }, [map, isLoaded, moved, west, south, east, north]);

  return null;
}

function MapPinIcon({ title }: { title: string }) {
  return (
    <button
      type="button"
      aria-label={title}
      className="block cursor-pointer drop-shadow-md"
    >
      <svg aria-hidden="true" viewBox="0 0 22 26" className="h-[26px] w-[22px]">
        <path
          d="M11 .5C16.6.5 21.2 5 21.2 10.6v.2c0 2.3-.8 4.5-2.2 6.4l-6.1 7.8a2.4 2.4 0 0 1-3.8 0L3 17.2A10.4 10.4 0 0 1 .8 10.8v-.2C.8 5 5.4.5 11 .5Z"
          className="fill-white"
        />
        <path
          d="M11 2C15.8 2 19.7 5.9 19.7 10.6v.2c0 2-.7 3.9-1.9 5.4l-6.1 7.9a.9.9 0 0 1-1.4 0l-6.1-7.9a8.7 8.7 0 0 1-1.9-5.4v-.2C2.3 5.9 6.2 2 11 2Zm0 11.9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
          className="fill-blue"
        />
      </svg>
    </button>
  );
}
