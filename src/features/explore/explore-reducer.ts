import type { MinRating } from "@/features/places/filter-places";
import type { PlaceCategory } from "@/features/places/types";
import type { Bounds } from "@/lib/geo";

export interface ExploreState {
  category: PlaceCategory;
  minRating: MinRating;
  bounds: Bounds;
}

export type ExploreAction =
  | { type: "categoryChanged"; category: PlaceCategory }
  | { type: "minRatingChanged"; minRating: MinRating };

/** Central Belo Horizonte, shown when the visitor's location is unknown. */
const DEFAULT_BOUNDS: Bounds = {
  south: -19.98,
  west: -43.99,
  north: -19.88,
  east: -43.88,
};

export const initialExploreState: ExploreState = {
  category: "restaurants",
  minRating: null,
  bounds: DEFAULT_BOUNDS,
};

export function exploreReducer(
  state: ExploreState,
  action: ExploreAction,
): ExploreState {
  switch (action.type) {
    case "categoryChanged":
      return { ...state, category: action.category };
    case "minRatingChanged":
      return { ...state, minRating: action.minRating };
  }
}
