import "server-only";

import type { Place, PlaceCategory } from "@/features/places/types";
import { type Bounds, containsPoint, type Coordinates } from "@/lib/geo";

import type { Card, Pin } from "./response-schemas";

const PHOTO_SIZE = { width: "800", height: "400" };

interface Results {
  category: PlaceCategory;
  bounds: Bounds;
  /** Ranked places of the area, which come without a position. */
  areaCards: Card[];
  /** Places around the first one, which may be outside the area. */
  nearbyCards: Card[];
  nearbyPins: Pin[];
}

export function toPlaces({
  category,
  bounds,
  areaCards,
  nearbyCards,
  nearbyPins,
}: Results): Place[] {
  const positionByKey = new Map(
    nearbyPins.map((pin): [string, Coordinates] => [
      itemKey(pin),
      { lat: pin.geoPoint.latitude, lng: pin.geoPoint.longitude },
    ]),
  );
  const positionById = new Map(
    nearbyCards.map((card) => [
      card.saveId.id,
      positionByKey.get(itemKey(card)) ?? null,
    ]),
  );
  const nearbyInArea = nearbyCards.filter((card) => {
    const position = positionById.get(card.saveId.id);
    return position && containsPoint(bounds, position);
  });

  const cardById = new Map(
    // Both sources describe a place equally, so a repeated one is harmless.
    [...areaCards, ...nearbyInArea].map((card) => [card.saveId.id, card]),
  );

  return [...cardById.values()].map((card) =>
    toPlace(card, category, positionById.get(card.saveId.id) ?? null),
  );
}

/** Cards and pins of one place share this key: "MapCard_x" and "MapPin_x". */
function itemKey({ stableDiffingType }: { stableDiffingType: string }): string {
  return stableDiffingType.replace(/^Map(Card|Pin)_/, "");
}

function toPlace(
  { saveId, cardTitle, cardPhoto, bubbleRating }: Card,
  category: PlaceCategory,
  coordinates: Coordinates | null,
): Place {
  return {
    id: saveId.id,
    category,
    name: cardTitle.string,
    coordinates,
    imageUrl:
      cardPhoto?.sizes.urlTemplate
        .replace("{width}", PHOTO_SIZE.width)
        .replace("{height}", PHOTO_SIZE.height) ?? null,
    // The provider sends zero for places that were never reviewed.
    rating: bubbleRating?.rating || null,
    reviewCount: parseReviewCount(bubbleRating?.numberReviews?.string),
    address: null,
    phone: null,
    tripadvisorUrl: `https://www.tripadvisor.com.br/${encodeURIComponent(saveId.id)}`,
    websiteUrl: null,
  };
}

/** Reads "(1.073)" as 1073, and gives up on abbreviations such as "1,2 mil". */
function parseReviewCount(value: string | undefined): number | null {
  const digits = value?.match(/^\((\d{1,3}(?:\.\d{3})*|\d+)\)$/)?.[1];
  return digits ? Number(digits.replaceAll(".", "")) : null;
}
