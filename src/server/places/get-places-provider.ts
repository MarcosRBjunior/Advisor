import "server-only";

import { getEnv } from "../env";
import { fixturePlacesProvider } from "./fixture/fixture-places-provider";
import type { PlacesProvider } from "./places-provider";
import { createTravelAdvisorProvider } from "./travel-advisor/travel-advisor-provider";

export function getPlacesProvider(): PlacesProvider {
  const { PLACES_PROVIDER: provider, RAPIDAPI_KEY: apiKey } = getEnv();

  // The environment check guarantees the key when this provider is chosen.
  return provider === "rapidapi" && apiKey
    ? createTravelAdvisorProvider(apiKey)
    : fixturePlacesProvider;
}
