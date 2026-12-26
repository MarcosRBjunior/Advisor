import { useEffect } from "react";

import type { Coordinates } from "@/lib/geo";

/** Restores a searchable zoom whenever the application moves the map. */
export function useZoomOnMove(
  map: google.maps.Map | null,
  center: Coordinates,
  zoom: number,
): void {
  useEffect(() => {
    map?.setZoom(zoom);
  }, [map, center, zoom]);
}
