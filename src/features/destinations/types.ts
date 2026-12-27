import type { Coordinates } from "@/lib/geo";

export interface Destination {
  id: string;
  name: string;
  coordinates: Coordinates;
}

export interface DestinationSuggestion extends Destination {
  /** State and country, which tell cities with the same name apart. */
  region: string;
}

export type SuggestDestinations = (
  input: string,
) => Promise<DestinationSuggestion[]>;
