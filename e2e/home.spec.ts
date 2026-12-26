import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("listitem").first()).toBeVisible();
});

test("refines places by category and rating", async ({ page }) => {
  await page.getByLabel("Tipo").selectOption("Hotéis");
  await expect(
    page.getByRole("heading", { level: 2, name: "Hotéis" }),
  ).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(5);

  await page.getByLabel("Avaliação").selectOption("4 ou mais");
  await expect(page.getByRole("listitem")).toHaveCount(2);
});

test("scrolls the list without scrolling the page", async ({ page }) => {
  await page.getByRole("listitem").last().scrollIntoViewIfNeeded();

  await expect(page.getByLabel("Tipo")).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("has no detectable accessibility violations", async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations).toEqual([]);
});

test.describe("with a known location", () => {
  test.use({
    geolocation: { latitude: -22.36, longitude: -47.38 },
    permissions: ["geolocation"],
  });

  test("searches around the visitor, once", async ({ page }) => {
    const searches: URL[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.pathname === "/api/places") searches.push(url);
    });

    await page.reload();
    await expect(page.getByRole("listitem").first()).toBeVisible();

    expect(searches).toHaveLength(1);
    expect(Number(searches[0]?.searchParams.get("south"))).toBeCloseTo(-22.41);
  });
});

test("explains that search is unavailable without the map service", async ({
  page,
}) => {
  const search = page.getByRole("combobox", { name: "Buscar destino" });

  await expect(search).toBeDisabled();
  await expect(search).toHaveAttribute("placeholder", "Busca indisponível");
});
