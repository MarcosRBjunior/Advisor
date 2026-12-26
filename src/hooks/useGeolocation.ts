import { useEffect, useRef } from "react";

import type { Coordinates } from "@/lib/geo";

/** Includes the time the visitor takes to answer the permission prompt. */
export const GEOLOCATION_TIMEOUT_MS = 8_000;

function requestPosition(): Promise<Coordinates | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) {
      resolve(null);
      return;
    }

    // The browser's own timeout only starts after permission is granted.
    setTimeout(() => resolve(null), GEOLOCATION_TIMEOUT_MS);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      () => resolve(null),
      { timeout: GEOLOCATION_TIMEOUT_MS },
    );
  });
}

/** Asks for the visitor's position once. Reports `null` when unavailable. */
export function useGeolocation(
  onSettled: (position: Coordinates | null) => void,
): void {
  const wasRequested = useRef(false);

  useEffect(() => {
    if (wasRequested.current) return;
    wasRequested.current = true;

    void requestPosition().then(onSettled);
  }, [onSettled]);
}
