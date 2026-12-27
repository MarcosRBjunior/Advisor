import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";

import { network } from "../../../tests/network";
import { suggestDestinations } from "./suggest-destinations";

const SEARCH_URL = "https://geocoding-api.open-meteo.com/v1/search";

const city = (id: number, overrides = {}) => ({
  id,
  name: "Belo Horizonte",
  latitude: -19.92,
  longitude: -43.94,
  feature_code: "PPLA",
  admin1: "Minas Gerais",
  country: "Brasil",
  population: 2721564,
  ...overrides,
});

it("suggests cities in Portuguese, the inhabited ones first", async () => {
  const queries: URLSearchParams[] = [];
  network.use(
    http.get(SEARCH_URL, ({ request }) => {
      queries.push(new URL(request.url).searchParams);
      return HttpResponse.json({
        results: [
          city(1, { feature_code: "PCLI", name: "A country" }),
          city(2, { feature_code: "PPLX", name: "A district" }),
          city(3, { population: undefined, admin1: undefined }),
          city(4),
        ],
      });
    }),
  );

  const suggestions = await suggestDestinations("Belo & co");

  expect(queries[0]?.get("name")).toBe("Belo & co");
  expect(queries[0]?.get("language")).toBe("pt");
  expect(suggestions).toEqual([
    {
      id: "4",
      name: "Belo Horizonte",
      region: "Minas Gerais, Brasil",
      coordinates: { lat: -19.92, lng: -43.94 },
    },
    expect.objectContaining({ id: "3", region: "Brasil" }),
  ]);
});

it("suggests nothing when no city matches", async () => {
  network.use(http.get(SEARCH_URL, () => HttpResponse.json({})));

  await expect(suggestDestinations("xqzw")).resolves.toEqual([]);
});

it("fails when the service refuses the search", async () => {
  network.use(
    http.get(SEARCH_URL, () => HttpResponse.json({}, { status: 429 })),
  );

  await expect(suggestDestinations("Belo")).rejects.toThrow("429");
});
