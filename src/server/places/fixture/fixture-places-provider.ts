import "server-only";

import type { Place } from "@/features/places/types";
import { type Bounds, longitudeSpan, wrapLongitude } from "@/lib/geo";

import type { PlacesProvider } from "../places-provider";
import { fixturePlaces } from "./fixture-places";

/** The sample set repeats at this distance, so any region has places. */
const TILE_DEGREES = 0.12;

/** Real providers also return a limited page of results. */
const MAX_RESULTS = 30;

export const fixturePlacesProvider: PlacesProvider = {
  name: "fixture",
  search: async ({ category, bounds }) =>
    fixturePlaces
      .filter((place) => place.category === category)
      .flatMap((place) => repeatInside(place, bounds))
      .slice(0, MAX_RESULTS),
};

function repeatInside(place: Place, bounds: Bounds): Place[] {
  const { coordinates } = place;
  if (!coordinates) return [];

  const rows = tileOffsets(coordinates.lat, bounds.south, bounds.north);
  const columns = tileOffsets(
    coordinates.lng,
    bounds.west,
    bounds.west + longitudeSpan(bounds),
  );

  return rows.flatMap((row) =>
    columns.map((column) => ({
      ...place,
      id: `${place.id}:${row}:${column}`,
      coordinates: {
        lat: coordinates.lat + row * TILE_DEGREES,
        lng: wrapLongitude(coordinates.lng + column * TILE_DEGREES),
      },
    })),
  );
}

/** Lists the whole-tile shifts that bring a value into the range. */
function tileOffsets(value: number, min: number, max: number): number[] {
  const first = Math.ceil((min - value) / TILE_DEGREES);
  const last = Math.floor((max - value) / TILE_DEGREES);
  return Array.from(
    { length: Math.max(last - first + 1, 0) },
    (_, index) => first + index,
  );
}
