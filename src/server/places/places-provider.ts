import "server-only";

import type { Place, PlacesQuery } from "@/features/places/types";

export interface PlacesProvider {
  readonly name: string;
  search: (query: PlacesQuery) => Promise<Place[]>;
}
