import "server-only";

import type { z } from "zod";

import type { PlaceCategory } from "@/features/places/types";

import { AppError } from "../../http/app-error";
import { fetchUpstream } from "../../http/fetch-upstream";
import type { PlacesProvider } from "../places-provider";
import {
  cardSchema,
  listResponseSchema,
  nearbyResponseSchema,
  parseItems,
  pinSchema,
} from "./response-schemas";
import { toPlaces } from "./to-places";

const HOST = "travel-advisor.p.rapidapi.com";

const LOCALE = { currency: "BRL", units: "km", lang: "pt_BR" };

// Required by the provider, but the bounding box is what selects the places.
const GEO_ID = 303374;

const CONTENT_TYPE: Record<PlaceCategory, string> = {
  restaurants: "restaurant",
  attractions: "attraction",
  hotels: "hotel",
};

/**
 * Each search costs two requests of the quota: the list of an area has no
 * positions, so they come from the places around the first one of that list.
 */
export function createTravelAdvisorProvider(apiKey: string): PlacesProvider {
  async function post<Schema extends z.ZodType>(
    path: string,
    body: object,
    schema: Schema,
  ): Promise<z.infer<Schema>> {
    const url = new URL(`https://${HOST}/${path}`);
    url.search = new URLSearchParams(LOCALE).toString();

    const response = schema.safeParse(
      await fetchUpstream(url, {
        headers: { "X-RapidAPI-Key": apiKey, "X-RapidAPI-Host": HOST },
        body,
      }),
    );
    // Failures also arrive as HTTP 200, with a list of errors as the body.
    if (!response.success) {
      throw new AppError("UPSTREAM_ERROR", "The provider failed.", {
        detail: `Unexpected response format from ${path}`,
      });
    }
    return response.data;
  }

  return {
    name: "travel-advisor",
    search: async ({ category, bounds }) => {
      const { south, west, north, east } = bounds;
      const list = await post(
        `${category}/v2/list`,
        {
          geoId: GEO_ID,
          boundingBox: {
            northEastCorner: { latitude: north, longitude: east },
            southWestCorner: { latitude: south, longitude: west },
          },
        },
        listResponseSchema,
      );
      const areaCards = list.data.AppPresentation_queryAppListV2.flatMap(
        ({ mapSections }) => readCards(mapSections),
      );
      const [first] = areaCards;
      if (!first) return [];

      const contentType = CONTENT_TYPE[category];
      const nearby = await post(
        "locations/v2/list-nearby",
        {
          contentId: first.saveId.id,
          contentType,
          filters: [{ id: "placetype", value: [contentType.toUpperCase()] }],
        },
        nearbyResponseSchema,
      );
      const { mapSections } = nearby.data.AppPresentation_queryNearToALocation;

      return toPlaces({
        category,
        bounds,
        areaCards,
        nearbyCards: readCards(mapSections),
        nearbyPins: parseItems(
          pinSchema,
          mapSections.flatMap(({ pins }) => pins ?? []),
        ),
      });
    },
  };
}

function readCards(sections: { content?: unknown[] | null }[]) {
  return parseItems(
    cardSchema,
    sections.flatMap(({ content }) => content ?? []),
  );
}
