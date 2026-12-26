import { useApiData } from "@/hooks/useApiData";
import type { ApiFailureCode } from "@/lib/api-client";

import { buildPlacesUrl } from "../api";
import type { Place, PlacesQuery } from "../types";

export type PlacesState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "empty" }
  | { status: "success"; places: Place[] }
  | { status: "error"; code: ApiFailureCode };

/** Loads the places for a query. Pass `null` while there is no area to search. */
export function usePlaces(
  query: PlacesQuery | null,
): PlacesState & { retry: () => void } {
  // Identical queries build the same URL, which avoids repeated requests.
  const { state, retry } = useApiData<Place[]>(query && buildPlacesUrl(query));

  if (state.status !== "success") return { ...state, retry };

  return state.data.length > 0
    ? { status: "success", places: state.data, retry }
    : { status: "empty", retry };
}
