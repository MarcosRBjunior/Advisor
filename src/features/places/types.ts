import type { Bounds, Coordinates } from "@/lib/geo";

export const PLACE_CATEGORIES = [
  "restaurants",
  "attractions",
  "hotels",
] as const;

export type PlaceCategory = (typeof PLACE_CATEGORIES)[number];

/** `null` means the provider did not supply the value. */
export interface Place {
  id: string;
  category: PlaceCategory;
  name: string;
  coordinates: Coordinates | null;
  imageUrl: string | null;
  rating: number | null;
  reviewCount: number | null;
  address: string | null;
  phone: string | null;
  tripadvisorUrl: string | null;
  websiteUrl: string | null;
}

export interface PlacesQuery {
  category: PlaceCategory;
  bounds: Bounds;
}
