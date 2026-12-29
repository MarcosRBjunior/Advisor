import { cards, expect, expectAccessible, markers, test } from "./fixtures";

const search = { name: "Buscar destino" };

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test.describe("UC-01: explore near me", () => {
  test("starts in Belo Horizonte when the location is denied", async ({
    page,
    searches,
  }) => {
    await expect(cards(page).first()).toBeVisible();

    expect(searches).toHaveLength(1);
    expect(Number(searches[0]?.get("south"))).toBeLessThan(-19.93);
    expect(Number(searches[0]?.get("north"))).toBeGreaterThan(-19.93);
  });

  test.describe("with permission", () => {
    test.use({
      geolocation: { latitude: -22.36, longitude: -47.38 },
      permissions: ["geolocation"],
    });

    test("searches around the visitor, once", async ({ page, searches }) => {
      await expect(cards(page).first()).toBeVisible();

      expect(searches).toHaveLength(1);
      expect(Number(searches[0]?.get("south"))).toBeLessThan(-22.36);
      expect(Number(searches[0]?.get("north"))).toBeGreaterThan(-22.36);
    });
  });
});

test("UC-02: explores a destination using only the keyboard", async ({
  page,
  searches,
}) => {
  await expect(cards(page).first()).toBeVisible();

  await page.getByRole("combobox", search).pressSequentially("Rio");
  await expect(page.getByRole("option", { name: /Rio Branco/ })).toBeVisible();
  await expectAccessible(page);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("region", { name: "Clima em Rio Branco" }),
  ).toBeVisible();
  await expect.poll(() => searches.length).toBe(2);
  expect(Number(searches[1]?.get("north"))).toBeGreaterThan(-9.97);
  await expect(cards(page).first()).toBeVisible();
});

test("UC-03: explores by moving the map", async ({ page, searches }) => {
  await expect(cards(page).first()).toBeVisible();

  await page.mouse.move(1200, 200);
  await page.mouse.down();
  await page.mouse.move(1000, 400, { steps: 5 });
  await page.mouse.up();
  const searchArea = page.getByRole("button", { name: "Buscar nesta área" });
  await expect(searchArea).toBeVisible();
  // Moving alone must not spend the provider quota.
  expect(searches).toHaveLength(1);
  await expectAccessible(page);
  await searchArea.click();
  await expect.poll(() => searches.length).toBe(2);
  await expect(searchArea).toBeHidden();

  const zoomOut = page.getByRole("button", { name: "Afastar" });
  // A click during the zoom animation cuts it short, so the count varies.
  await expect(async () => {
    await zoomOut.click();
    await expect(
      page.getByText("Aproxime o mapa para ver os lugares."),
    ).toBeVisible({ timeout: 500 });
  }).toPass();
  expect(searches).toHaveLength(2);
});

test("UC-04: refines the list and the map together", async ({ page }) => {
  await page.getByLabel("Tipo").selectOption("Hotéis");
  await expect(
    page.getByRole("heading", { level: 2, name: "Hotéis" }),
  ).toBeVisible();
  await expect(cards(page).first()).toBeVisible();
  const total = await cards(page).count();
  await expect(markers(page)).toHaveCount(total);

  await page.getByLabel("Avaliação").selectOption("4 ou mais");

  await expect.poll(() => cards(page).count()).toBeLessThan(total);
  await expect(markers(page)).toHaveCount(await cards(page).count());
});

test("UC-05: opens a place from its marker", async ({ page }) => {
  await markers(page).filter({ hasText: "Sabor de Mentira" }).click();

  const card = page.locator("article[aria-current=true]");
  await expect(
    card.getByRole("heading", { name: "Sabor de Mentira" }),
  ).toBeInViewport();
  await expect(cards(page).getByRole("link").first()).toHaveAttribute(
    "rel",
    "noopener noreferrer",
  );
});

test("recovers when places cannot be loaded", async ({ page }) => {
  await expect(cards(page).first()).toBeVisible();
  await page.route("**/api/places?*", (route) =>
    route.fulfill({
      status: 503,
      json: { error: { code: "QUOTA_EXCEEDED", message: "", requestId: "1" } },
    }),
  );

  await page.getByLabel("Tipo").selectOption("Atrações");
  await expect(page.getByText(/limite de consultas/)).toBeVisible();
  await expectAccessible(page);

  await page.unroute("**/api/places?*");
  await page.getByRole("button", { name: "Tentar novamente" }).click();
  await expect(cards(page).first()).toBeVisible();
});

test("scrolls the list without scrolling the page", async ({ page }) => {
  await cards(page).last().scrollIntoViewIfNeeded();

  await expect(page.getByLabel("Tipo")).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("has no detectable accessibility violations", async ({ page }) => {
  await expect(cards(page).first()).toBeVisible();

  await expectAccessible(page);
});

test.describe("without the map", () => {
  test.use({ isMapAvailable: false });

  test("keeps the list and the city search working", async ({
    page,
    searches,
  }) => {
    await expect(
      page.getByText("Não foi possível carregar o mapa."),
    ).toBeVisible();
    await expect(cards(page).first()).toBeVisible();
    await expectAccessible(page);

    await page.getByRole("combobox", search).fill("Rio");
    await page.getByRole("option", { name: /Rio Branco/ }).click();

    await expect.poll(() => searches.length).toBe(2);
    expect(Number(searches[1]?.get("north"))).toBeGreaterThan(-9.97);
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("switches between the list and the map", async ({ page, searches }) => {
    await expect(cards(page).first()).toBeVisible();
    await expect(markers(page).first()).toBeHidden();
    await expectAccessible(page);

    await page.getByRole("button", { name: "Ver mapa" }).click();
    await expect(markers(page).first()).toBeVisible();
    await expect(cards(page).first()).toBeHidden();
    await expectAccessible(page);
    await markers(page).filter({ hasText: "Sabor de Mentira" }).click();

    await page.getByRole("button", { name: "Ver lista" }).click();
    await expect(
      page.getByRole("heading", { name: "Sabor de Mentira" }),
    ).toBeInViewport();
    expect(searches).toHaveLength(1);
  });
});
