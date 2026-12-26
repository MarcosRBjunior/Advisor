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

/** Builds a square area, in degrees, around a point. */
export function boundsAround(
  { lat, lng }: Coordinates,
  halfSpan: number,
): Bounds {
  return {
    south: Math.max(lat - halfSpan, -90),
    west: wrapLongitude(lng - halfSpan),
    north: Math.min(lat + halfSpan, 90),
    east: wrapLongitude(lng + halfSpan),
  };
}

/** Brings a longitude back to the -180 to 180 range. */
export function wrapLongitude(lng: number): number {
  return ((((lng + 180) % 360) + 360) % 360) - 180;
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
