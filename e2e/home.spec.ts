import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("shows the product name", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Travel Advisor" }),
  ).toBeVisible();
});

test("has no detectable accessibility violations", async ({ page }) => {
  await page.goto("/");

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations).toEqual([]);
});
