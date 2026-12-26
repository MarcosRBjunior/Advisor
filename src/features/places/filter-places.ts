import type { Place } from "./types";

/** `null` keeps every place, including those without a rating. */
export type MinRating = number | null;

export const MIN_RATING_OPTIONS = [3, 4, 4.5] as const;

export function filterByRating(places: Place[], minRating: MinRating): Place[] {
  if (minRating === null) return places;

  return places.filter(({ rating }) => rating !== null && rating >= minRating);
}
