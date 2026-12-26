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
