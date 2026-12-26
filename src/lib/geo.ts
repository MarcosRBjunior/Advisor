export interface Coordinates {
  lat: number;
  lng: number;
}

/** A map viewport. `west > east` means it crosses the 180° meridian. */
export interface Bounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export function longitudeSpan({ west, east }: Bounds): number {
  return west <= east ? east - west : east - west + 360;
}

export function containsPoint(bounds: Bounds, point: Coordinates): boolean {
  const { south, west, north, east } = bounds;
  const withinLatitude = point.lat >= south && point.lat <= north;
  const withinLongitude =
    west <= east
      ? point.lng >= west && point.lng <= east
      : point.lng >= west || point.lng <= east;

  return withinLatitude && withinLongitude;
}
