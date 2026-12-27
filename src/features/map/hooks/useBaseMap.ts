import type { StyleSpecification } from "maplibre-gl";
import { useCallback, useEffect, useState } from "react";

import { localizeStyle } from "../localize-style";

const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const TIMEOUT_MS = 10_000;

export type BaseMap =
  | { status: "loading" }
  | { status: "ready"; style: StyleSpecification }
  | { status: "unavailable" };

async function loadStyle(signal: AbortSignal): Promise<StyleSpecification> {
  const response = await fetch(STYLE_URL, { signal });
  if (!response.ok) throw new Error(`Map style failed: ${response.status}`);
  return localizeStyle((await response.json()) as StyleSpecification);
}

/** Loads the map drawing rules. Call `fail` when the map cannot be drawn. */
export function useBaseMap(): { baseMap: BaseMap; fail: () => void } {
  const [baseMap, setBaseMap] = useState<BaseMap>({ status: "loading" });
  const fail = useCallback(() => setBaseMap({ status: "unavailable" }), []);

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(TIMEOUT_MS),
    ]);

    loadStyle(signal).then(
      (style) => setBaseMap({ status: "ready", style }),
      () => {
        if (!controller.signal.aborted) fail();
      },
    );

    return () => controller.abort();
  }, [fail]);

  return { baseMap, fail };
}
