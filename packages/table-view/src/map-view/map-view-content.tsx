import { useEffect, useRef, useState } from "react";

import { Icon } from "@notion-kit/icons";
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
import { Button } from "@notion-kit/ui/primitives";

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
        className="py-8 text-sm text-texSec"
      >
        Add a Place property to display pins in Map.
      </Table.Content>
    );
  return (
    <MapViewReady property={resolution.property} locked={resources.locked} />
  );
}

function MapViewReady({
  property,
  locked,
}: {
  property: ColumnInfo;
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
      return [
        {
          id: row.id,
          title: row.getTitleCell().cell.value.trim() || "New page",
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
      [table.getTitleColumnId()]: name || address,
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
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={pin.title}
                  className="drop-shadow-md hover:bg-transparent"
                >
                  <Icon.MapPinFill className="size-6.5 fill-bluIcoAccPri" />
                </Button>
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
