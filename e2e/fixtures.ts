import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";

const MAPS_SCRIPT = /^https:\/\/maps\.googleapis\.com\/maps\/api\/js/;

interface Fixtures {
  /** Turn off to simulate a failure to load Google Maps. */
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
    await page.route(MAPS_SCRIPT, (route) =>
      isMapAvailable
        ? route.fulfill({ path: join(__dirname, "fake-google-maps.js") })
        : route.abort(),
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
