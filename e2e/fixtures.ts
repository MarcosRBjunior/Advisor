import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";

const MAP_STYLE = "https://tiles.openfreemap.org/styles/*";
const CITY_SEARCH = "https://geocoding-api.open-meteo.com/v1/search?*";

// The real map library draws this blank style, so tests need no network.
const blankStyle = {
  version: 8,
  sources: {},
  layers: [{ id: "background", type: "background" }],
};

const cities = [
  { id: 1, name: "Rio de Janeiro", latitude: -22.91, longitude: -43.2 },
  { id: 2, name: "Rio Branco", latitude: -9.97, longitude: -67.8 },
].map((city) => ({ ...city, feature_code: "PPLA", country: "Brasil" }));

interface Fixtures {
  /** Turn off to simulate a failure to load the map. */
  isMapAvailable: boolean;
  /** Areas and categories searched so far. */
  searches: URLSearchParams[];
}

export const test = base.extend<Fixtures>({
  isMapAvailable: [true, { option: true }],
  searches: async ({}, provide) => {
    await provide([]);
  },
  page: async ({ page, isMapAvailable, searches }, provide) => {
    const policyViolations: string[] = [];
    page.on("console", (message) => {
      if (message.text().includes("Content Security Policy")) {
        policyViolations.push(message.text());
      }
    });
    page.on("request", (request) => {
      const { pathname, searchParams } = new URL(request.url());
      if (pathname === "/api/places") searches.push(searchParams);
    });
    await page.route(MAP_STYLE, (route) =>
      isMapAvailable ? route.fulfill({ json: blankStyle }) : route.abort(),
    );

    await page.route(CITY_SEARCH, (route) =>
      route.fulfill({ json: { results: cities } }),
    );

    await provide(page);

    expect(policyViolations).toEqual([]);
  },
});

export { expect };

export const placeList = (page: Page) =>
  page.getByRole("region", { name: /Restaurantes|Atrações|Hotéis/ });

export const cards = (page: Page) => placeList(page).getByRole("listitem");

export const markers = (page: Page) =>
  page.getByRole("region", { name: "Mapa" }).locator("button[aria-pressed]");

export async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
}
