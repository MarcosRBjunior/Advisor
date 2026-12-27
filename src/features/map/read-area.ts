import type { Map as MapInstance } from "maplibre-gl";

import { type Bounds, wrapLongitude } from "@/lib/geo";

/** Below this zoom the area is too wide to give useful results. */
export const MIN_SEARCH_ZOOM = 10;

// About one metre: enough to ignore noise between identical viewports.
const COORDINATE_DECIMALS = 5;

const round = (value: number) => Number(value.toFixed(COORDINATE_DECIMALS));

/** Returns `null` when the map is zoomed out too far to search. */
export function readArea(
  map: Pick<MapInstance, "getBounds" | "getZoom">,
): Bounds | null {
  if (map.getZoom() < MIN_SEARCH_ZOOM) return null;

  const bounds = map.getBounds();
  return {
    south: round(bounds.getSouth()),
    // The map keeps counting past 180° when dragged around the world.
    west: round(wrapLongitude(bounds.getWest())),
    north: round(bounds.getNorth()),
    east: round(wrapLongitude(bounds.getEast())),
  };
}
