import type { Coordinates } from "@/lib/geo";

export interface Destination {
  id: string;
  name: string;
  coordinates: Coordinates;
}

export interface DestinationSuggestion {
  id: string;
  name: string;
  /** State and country, which tell cities with the same name apart. */
  region: string;
  /** Loads the coordinates. Billed by the provider, so call it on selection. */
  resolve: () => Promise<Destination>;
}

export type SuggestDestinations = (
  input: string,
) => Promise<DestinationSuggestion[]>;
