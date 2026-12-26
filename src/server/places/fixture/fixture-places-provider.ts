import "server-only";

import { containsPoint } from "@/lib/geo";

import type { PlacesProvider } from "../places-provider";
import { fixturePlaces } from "./fixture-places";

export const fixturePlacesProvider: PlacesProvider = {
  name: "fixture",
  search: async ({ category, bounds }) =>
    fixturePlaces.filter(
      (place) =>
        place.category === category &&
        place.coordinates !== null &&
        containsPoint(bounds, place.coordinates),
    ),
};
