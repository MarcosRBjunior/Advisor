import type { PlacesQuery } from "./types";

export function buildPlacesUrl({ category, bounds }: PlacesQuery): string {
  const params = new URLSearchParams({
    category,
    south: String(bounds.south),
    west: String(bounds.west),
    north: String(bounds.north),
    east: String(bounds.east),
  });

  return `/api/places?${params}`;
}
