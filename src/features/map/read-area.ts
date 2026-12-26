import type { Bounds } from "@/lib/geo";

/** Below this zoom the area is too wide to give useful results. */
export const MIN_SEARCH_ZOOM = 11;

// About one metre: enough to ignore noise between identical viewports.
const COORDINATE_DECIMALS = 5;

const round = (value: number) => Number(value.toFixed(COORDINATE_DECIMALS));

/** Returns `null` when the map is zoomed out too far to search. */
export function readArea(map: google.maps.Map): Bounds | null {
  const bounds = map.getBounds()?.toJSON();
  if (!bounds || (map.getZoom() ?? 0) < MIN_SEARCH_ZOOM) return null;

  return {
    south: round(bounds.south),
    west: round(bounds.west),
    north: round(bounds.north),
    east: round(bounds.east),
  };
}
