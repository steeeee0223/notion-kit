import { useCallback, useEffect, useEffectEvent, useState } from "react";
import type * as MapLibreGL from "maplibre-gl";

import { cn, cva, type VariantProps } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";
import {
  Button,
  groupVariants,
  TooltipPreset,
} from "@notion-kit/ui/primitives";

import { useCurrentLocation } from "./use-current-location";
import { useMap } from "./use-map";
import { useMapBearing, useMapPitch } from "./use-map-state";

const positionClasses = cva("", {
  variants: {
    position: {
      "top-left": "top-2 left-2",
      "top-right": "top-2 right-2",
      "bottom-left": "bottom-2 left-2",
      "bottom-right": "right-2 bottom-10",
    },
  },
});
type Position = VariantProps<typeof positionClasses>["position"];

export interface MapControlsProps extends React.PropsWithChildren {
  /** Position of the controls on the map (default: "bottom-right") */
  position?: Position;
  className?: string;
}

function MapControls({
  position = "bottom-right",
  className,
  ...props
}: MapControlsProps) {
  return (
    <div
      data-slot="map-controls"
      className={cn(
        "absolute z-10 flex flex-col gap-1.5",
        positionClasses({ position }),
        className,
      )}
      {...props}
    />
  );
}

function MapControlGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="map-control-group"
      className={cn(
        groupVariants(),
        "w-7 items-center overflow-hidden rounded-md border border-border bg-main py-0.5 shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

function MapControlButton({
  "aria-label": label = "",
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <TooltipPreset description={label} collisionPadding={16} side="left">
      <Button
        type="button"
        variant="hint"
        className={cn("size-6 [&_svg]:fill-current", className)}
        aria-label={label}
        {...props}
      />
    </TooltipPreset>
  );
}

interface MapControlProps {
  className?: string;
}

type MapViewMode = "2d" | "3d";

interface MapViewModeToggleProps extends MapControlProps {
  /** Pitch to use when switching to 3D view (default: 60) */
  pitch?: number;
  /** Bearing to use when switching to 3D view (default: -20) */
  bearing?: number;
  /** Animation duration in milliseconds (default: 600) */
  duration?: number;
  /** Pitch threshold used to decide whether the map is currently in 3D (default: 10) */
  threshold?: number;
  /** Callback fired after a view mode is requested */
  onModeChange?: (mode: MapViewMode) => void;
}

function MapViewModeIcon({ mode }: { mode: MapViewMode }) {
  const is3D = mode === "3d";

  return (
    <svg
      aria-hidden="true"
      role="graphics-symbol"
      viewBox="0 0 20 20"
      className="size-4"
    >
      <path
        d="M4 6.5 10 3l6 3.5-6 3.5L4 6.5Z"
        className={cn("fill-current", is3D ? "opacity-100" : "opacity-40")}
      />
      {is3D ? (
        <>
          <path d="M4 8.25 9.25 11.3v5L4 13.25v-5Z" />
          <path d="M16 8.25 10.75 11.3v5L16 13.25v-5Z" />
        </>
      ) : (
        <path d="M4 10.25 10 13.75l6-3.5v2.25L10 16 4 12.5v-2.25Z" />
      )}
    </svg>
  );
}

function MapViewModeToggle({
  className,
  pitch = 60,
  bearing = -20,
  duration = 600,
  threshold = 10,
  onModeChange,
}: MapViewModeToggleProps) {
  const { map } = useMap();
  const currentPitch = useMapPitch();
  const is3D = currentPitch > threshold;
  const nextMode = is3D ? "2d" : "3d";

  const handleToggle = useCallback(() => {
    if (!map) return;

    map.easeTo({
      pitch: is3D ? 0 : pitch,
      bearing: is3D ? 0 : bearing,
      duration,
    });
    onModeChange?.(nextMode);
  }, [bearing, duration, is3D, map, nextMode, onModeChange, pitch]);

  return (
    <MapControlButton
      onClick={handleToggle}
      aria-label={is3D ? "Switch to 2D view" : "Switch to 3D view"}
      aria-pressed={is3D}
      className={className}
    >
      <MapViewModeIcon mode={is3D ? "3d" : "2d"} />
    </MapControlButton>
  );
}

function MapZoomIn({ className }: MapControlProps) {
  const { map } = useMap();
  const handleZoomIn = useCallback(() => {
    map?.zoomTo(map.getZoom() + 1, { duration: 300 });
  }, [map]);
  return (
    <MapControlButton
      onClick={handleZoomIn}
      aria-label="Zoom in"
      className={className}
    >
      <Icon.Plus className="size-3.5!" />
    </MapControlButton>
  );
}

function MapZoomOut({ className }: MapControlProps) {
  const { map } = useMap();
  const handleZoomOut = useCallback(() => {
    map?.zoomTo(map.getZoom() - 1, { duration: 300 });
  }, [map]);
  return (
    <MapControlButton
      onClick={handleZoomOut}
      aria-label="Zoom out"
      className={className}
    >
      <Icon.Minus className="size-3.5!" />
    </MapControlButton>
  );
}

interface MapLocateProps extends MapControlProps {
  /** Callback with user coordinates when located */
  onLocate?: (coords: { lng: number; lat: number }) => void;
}

function MapLocate({ className, onLocate }: MapLocateProps) {
  const { map } = useMap();
  const { coordinates } = useCurrentLocation();

  return (
    <MapControlButton
      onClick={() => {
        if (!coordinates) return;
        const location = {
          lng: coordinates[0],
          lat: coordinates[1],
        };
        void map?.flyTo({
          center: location,
          zoom: 14,
          duration: 1500,
        });
        onLocate?.(location);
      }}
      aria-label="Find my location"
      className={className}
    >
      <Icon.Locate />
    </MapControlButton>
  );
}

function MapFullScreen({ className }: MapControlProps) {
  const { map } = useMap();
  return (
    <MapControlButton
      onClick={() => {
        const container = map?.getContainer();
        if (!container) return;
        if (document.fullscreenElement) {
          void document.exitFullscreen();
        } else {
          void container.requestFullscreen();
        }
      }}
      aria-label="Toggle fullscreen"
      className={className}
    >
      <Icon.Maximize />
    </MapControlButton>
  );
}

interface MapAddPinProps extends MapControlProps {
  /** Callback with the clicked coordinates; add pin mode then ends */
  onAddPin: (coords: { lng: number; lat: number }) => void;
}

/**
 * Toggles add pin mode. While it is on, the next map click reports its
 * coordinates. Escape or a pointer press outside the map cancels the mode.
 */
function MapAddPin({ className, onAddPin }: MapAddPinProps) {
  const { map } = useMap();
  const [active, setActive] = useState(false);

  const handleMapClick = useEffectEvent((event: MapLibreGL.MapMouseEvent) => {
    setActive(false);
    onAddPin({ lng: event.lngLat.lng, lat: event.lngLat.lat });
  });

  useEffect(() => {
    if (!map || !active) return;
    const canvas = map.getCanvas();
    const container = map.getContainer();
    const cancel = () => setActive(false);
    const handlePointerDown = (event: PointerEvent) => {
      if (!container.contains(event.target as Node)) cancel();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") cancel();
    };

    canvas.style.cursor = "crosshair";
    map.on("click", handleMapClick);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      canvas.style.cursor = "";
      map.off("click", handleMapClick);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [map, active]);

  return (
    <MapControlButton
      onClick={() => setActive(!active)}
      aria-label={active ? "Cancel add pin" : "Add pin"}
      aria-pressed={active}
      className={className}
    >
      {active ? <Icon.Close className="size-3.5!" /> : <Icon.MapPinPlusSmall />}
    </MapControlButton>
  );
}

function MapCompass({ className }: MapControlProps) {
  const { map } = useMap();
  const bearing = useMapBearing();
  const pitch = useMapPitch();

  return (
    <MapControlButton
      onClick={() => map?.resetNorthPitch({ duration: 300 })}
      aria-label="Reset bearing to north"
      className={className}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5 transition-transform duration-200"
        style={{
          transform: `rotateX(${pitch}deg) rotateZ(${-bearing}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        <path d="M12 2L16 12H12V2Z" className="fill-red-500" />
        <path d="M12 2L8 12H12V2Z" className="fill-red-300" />
        <path d="M12 22L16 12H12V22Z" className="fill-icon" />
        <path d="M12 22L8 12H12V22Z" className="fill-icon-secondary" />
      </svg>
    </MapControlButton>
  );
}

export {
  MapControls,
  MapAddPin,
  MapControlGroup,
  MapCompass,
  MapFullScreen,
  MapViewModeToggle,
  MapZoomIn,
  MapZoomOut,
  MapLocate,
};
