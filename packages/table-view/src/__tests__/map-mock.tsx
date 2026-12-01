import type * as MapKit from "@notion-kit/map";

/**
 * jsdom has no WebGL, so tests replace `@notion-kit/map` with DOM stubs.
 * `MapAddPin` adds a pin at {@link ADD_PIN_COORDS} when clicked.
 */
export const ADD_PIN_COORDS = { lng: 121.5654, lat: 25.033 };

function Children({ children }: React.PropsWithChildren) {
  return <>{children}</>;
}

export const Map = Children;
export const MapControls = Children;
export const MapControlGroup = Children;
export const MapMarkerContent = Children;
export const MapMarkerTooltip = () => null;

export function MapMarker({
  children,
  onClick,
}: Pick<MapKit.MapMarkerProps, "children" | "onClick">) {
  return (
    <div
      data-slot="map-marker"
      ref={(element) => {
        if (!element || !onClick) return;
        element.addEventListener("click", onClick);
        return () => element.removeEventListener("click", onClick);
      }}
    >
      {children}
    </div>
  );
}

export function MapAddPin({
  onAddPin,
}: React.ComponentProps<typeof MapKit.MapAddPin>) {
  return (
    <button type="button" onClick={() => onAddPin(ADD_PIN_COORDS)}>
      Add pin
    </button>
  );
}

export function useMap() {
  return { map: null, isLoaded: false };
}
