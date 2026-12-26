import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { network } from "../../../../tests/network";
import { createTravelAdvisorProvider } from "./travel-advisor-provider";

const HOST = "https://travel-advisor.p.rapidapi.com";
const provider = createTravelAdvisorProvider("test-key");
const query = {
  category: "restaurants",
  bounds: { south: -20, west: -44, north: -19.9, east: -43.9 },
} as const;

const card = (id: string, overrides: object = {}) => ({
  stableDiffingType: `MapCard_restaurant_${id}`,
  saveId: { id },
  cardTitle: { string: `Lugar ${id}` },
  cardPhoto: {
    sizes: { urlTemplate: "https://photos.test/a.jpg?w={width}&h={height}" },
  },
  bubbleRating: { rating: 4.5, numberReviews: { string: "(1.073)" } },
  ...overrides,
});

const pin = (id: string, latitude: unknown = -19.95) => ({
  stableDiffingType: `MapPin_restaurant_${id}`,
  geoPoint: { latitude, longitude: -43.95 },
});

interface Upstream {
  area?: unknown[];
  nearby?: unknown[];
  pins?: unknown[];
}

function serve({ area = [], nearby = [], pins = [] }: Upstream) {
  const requests: { path: string; key: string | null; body: unknown }[] = [];
  const record = async (request: Request) =>
    requests.push({
      path: new URL(request.url).pathname,
      key: request.headers.get("X-RapidAPI-Key"),
      body: await request.json(),
    });

  network.use(
    http.post(`${HOST}/restaurants/v2/list`, async ({ request }) => {
      await record(request);
      return HttpResponse.json({
        data: {
          AppPresentation_queryAppListV2: [
            { mapSections: [{ content: area }] },
          ],
        },
      });
    }),
    http.post(`${HOST}/locations/v2/list-nearby`, async ({ request }) => {
      await record(request);
      return HttpResponse.json({
        data: {
          AppPresentation_queryNearToALocation: {
            mapSections: [{ pins }, { content: nearby }],
          },
        },
      });
    }),
  );
  return requests;
}

describe("Travel Advisor provider", () => {
  it("searches the area, then the positions around its first place", async () => {
    const requests = serve({ area: [card("1")] });

    await provider.search(query);

    expect(requests).toEqual([
      {
        path: "/restaurants/v2/list",
        key: "test-key",
        body: expect.objectContaining({
          boundingBox: {
            northEastCorner: { latitude: -19.9, longitude: -43.9 },
            southWestCorner: { latitude: -20, longitude: -44 },
          },
        }),
      },
      {
        path: "/locations/v2/list-nearby",
        key: "test-key",
        body: {
          contentId: "1",
          contentType: "restaurant",
          filters: [{ id: "placetype", value: ["RESTAURANT"] }],
        },
      },
    ]);
  });

  it("joins both answers without repeating places or leaving the area", async () => {
    serve({
      area: [card("1"), card("2")],
      nearby: [card("1"), card("3"), card("far"), card("lost")],
      pins: [pin("1"), pin("3"), pin("far", -25)],
    });

    const places = await provider.search(query);

    expect(places.map(({ id, coordinates }) => [id, coordinates])).toEqual([
      ["1", { lat: -19.95, lng: -43.95 }],
      ["2", null],
      ["3", { lat: -19.95, lng: -43.95 }],
    ]);
    expect(places[0]).toMatchObject({
      name: "Lugar 1",
      category: "restaurants",
      imageUrl: "https://photos.test/a.jpg?w=800&h=400",
      rating: 4.5,
      reviewCount: 1073,
      tripadvisorUrl: "https://www.tripadvisor.com.br/1",
    });
  });

  it("drops malformed items and keeps the rest", async () => {
    serve({
      area: [
        null,
        card("a", { cardTitle: null }),
        card("b", { saveId: {} }),
        card("c", { cardPhoto: "?", bubbleRating: { rating: "alta" } }),
        card("d", {
          bubbleRating: { rating: 0, numberReviews: { string: "1,2 mil" } },
        }),
      ],
      nearby: [card("c")],
      pins: [{}, pin("c", 200)],
    });

    const empty = { rating: null, reviewCount: null, coordinates: null };
    await expect(provider.search(query)).resolves.toMatchObject([
      { id: "c", imageUrl: null, ...empty },
      { id: "d", ...empty },
    ]);
  });

  it("spends a single request on an area without places", async () => {
    const requests = serve({});

    await expect(provider.search(query)).resolves.toEqual([]);
    expect(requests).toHaveLength(1);
  });

  it("reports an error that arrives as a successful answer", async () => {
    network.use(
      http.post(`${HOST}/restaurants/v2/list`, () =>
        HttpResponse.json({ errors: [{ message: "Not found" }] }),
      ),
    );

    await expect(provider.search(query)).rejects.toMatchObject({
      code: "UPSTREAM_ERROR",
    });
  });

  it("reports a spent quota", async () => {
    network.use(
      http.post(`${HOST}/restaurants/v2/list`, () =>
        HttpResponse.json({}, { status: 429 }),
      ),
    );

    await expect(provider.search(query)).rejects.toMatchObject({
      code: "QUOTA_EXCEEDED",
    });
  });
});
