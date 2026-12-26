import type { Destination } from "@/features/destinations/types";
import type { MinRating } from "@/features/places/filter-places";
import type { PlaceCategory } from "@/features/places/types";
import type { Bounds, Coordinates } from "@/lib/geo";

export interface ExploreState {
  category: PlaceCategory;
  minRating: MinRating;
  /** Where the application moves the map to; not where the visitor moved it. */
  center: Coordinates;
  /** Visible area, or `null` while it is unknown or too wide. */
  area: Bounds | null;
  isAreaTooWide: boolean;
  /** Searching waits for the location, to avoid spending quota twice. */
  isLocating: boolean;
  selectedPlaceId: string | null;
  /** The searched city. Moving the map does not change it. */
  destination: Destination | null;
}

export type ExploreAction =
  | { type: "categoryChanged"; category: PlaceCategory }
  | { type: "minRatingChanged"; minRating: MinRating }
  | { type: "locationSettled"; position: Coordinates | null }
  | { type: "destinationSelected"; destination: Destination }
  | { type: "mapInteracted" }
  | { type: "areaChanged"; area: Bounds | null }
  | { type: "placeSelected"; placeId: string };

export const initialExploreState: ExploreState = {
  category: "restaurants",
  minRating: null,
  // Belo Horizonte, shown when the visitor's location is unknown.
  center: { lat: -19.93, lng: -43.935 },
  area: null,
  isAreaTooWide: false,
  isLocating: true,
  selectedPlaceId: null,
  destination: null,
};

export function exploreReducer(
  state: ExploreState,
  action: ExploreAction,
): ExploreState {
  switch (action.type) {
    case "categoryChanged":
      return { ...state, category: action.category, selectedPlaceId: null };
    case "minRatingChanged":
      return { ...state, minRating: action.minRating };
    case "locationSettled":
      // The visitor already took control, so a late position must not move them.
      if (!state.isLocating) return state;
      return action.position
        ? { ...state, isLocating: false, center: action.position, area: null }
        : { ...state, isLocating: false };
    case "destinationSelected":
      return {
        ...state,
        destination: action.destination,
        center: action.destination.coordinates,
        // Nothing was searched yet while locating, so skip the old area.
        area: state.isLocating ? null : state.area,
        isLocating: false,
        selectedPlaceId: null,
      };
    case "mapInteracted":
      return state.isLocating ? { ...state, isLocating: false } : state;
    case "areaChanged":
      return {
        ...state,
        area: action.area,
        isAreaTooWide: action.area === null,
      };
    case "placeSelected":
      return { ...state, selectedPlaceId: action.placeId };
  }
}
