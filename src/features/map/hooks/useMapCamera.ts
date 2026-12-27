import { useEffect } from "react";
import type { MapRef } from "react-map-gl/maplibre";

import type { Coordinates } from "@/lib/geo";

/** Shows `center` at a searchable zoom whenever the application changes it. */
export function useMapCamera(
  map: MapRef | null,
  center: Coordinates,
  zoom: number,
): void {
  useEffect(() => {
    // Searched areas are rectangles aligned to north, so the map must be too.
    map?.getMap().touchZoomRotate.disableRotation();
    map?.getMap().keyboard.disableRotation();
  }, [map]);

  useEffect(() => {
    map?.jumpTo({ center, zoom });
  }, [map, center, zoom]);
}
