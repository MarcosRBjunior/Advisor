import { useCallback, useEffect, useState } from "react";

import {
  type ApiFailureCode,
  ApiRequestError,
  getApiData,
} from "@/lib/api-client";

import { buildPlacesUrl } from "../api";
import type { Place, PlacesQuery } from "../types";

export type PlacesState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "empty" }
  | { status: "success"; places: Place[] }
  | { status: "error"; code: ApiFailureCode };

interface SettledRequest {
  url: string;
  attempt: number;
  state: PlacesState;
}

/** Loads the places for a query. Pass `null` while there is no area to search. */
export function usePlaces(
  query: PlacesQuery | null,
): PlacesState & { retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<SettledRequest | null>(null);

  // Depending on the URL keeps equal queries from triggering a new request.
  const url = query && buildPlacesUrl(query);

  useEffect(() => {
    if (!url) return;

    const controller = new AbortController();

    const settle = (state: PlacesState) => {
      if (!controller.signal.aborted) setSettled({ url, attempt, state });
    };

    getApiData<Place[]>(url, controller.signal).then(
      (places) =>
        settle(
          places.length > 0
            ? { status: "success", places }
            : { status: "empty" },
        ),
      (error: unknown) =>
        settle({
          status: "error",
          code:
            error instanceof ApiRequestError ? error.code : "INTERNAL_ERROR",
        }),
    );

    return () => controller.abort();
  }, [url, attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  if (!url) return { status: "idle", retry };

  const isCurrent = settled?.url === url && settled.attempt === attempt;
  return { ...(isCurrent ? settled.state : { status: "loading" }), retry };
}
