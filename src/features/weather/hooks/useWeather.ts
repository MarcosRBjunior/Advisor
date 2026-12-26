import { type ApiDataState, useApiData } from "@/hooks/useApiData";
import type { Coordinates } from "@/lib/geo";

import type { Weather } from "../types";

/** Loads the current weather. Pass `null` while no city was searched. */
export function useWeather(
  coordinates: Coordinates | null,
): ApiDataState<Weather> {
  const url =
    coordinates &&
    `/api/weather?${new URLSearchParams({
      lat: String(coordinates.lat),
      lng: String(coordinates.lng),
    })}`;

  return useApiData<Weather>(url).state;
}
