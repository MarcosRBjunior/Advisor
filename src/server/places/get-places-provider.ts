import "server-only";

import { getEnv } from "../env";
import { fixturePlacesProvider } from "./fixture/fixture-places-provider";
import type { PlacesProvider } from "./places-provider";

export function getPlacesProvider(): PlacesProvider {
  const { PLACES_PROVIDER: provider } = getEnv();

  switch (provider) {
    case "fixture":
      return fixturePlacesProvider;
    case "rapidapi":
      throw new Error("The rapidapi places provider is not available yet");
  }
}
