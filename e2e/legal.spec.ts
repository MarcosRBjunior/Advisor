import { expect, expectAccessible, test } from "./fixtures";

for (const { link, title, source } of [
  {
    link: "Privacidade",
    title: "Privacidade",
    source: "https://openfreemap.org/privacy/",
  },
  {
    link: "Termos de uso",
    title: "Termos de uso",
    source: "https://www.openstreetmap.org/copyright",
  },
]) {
  test(`opens "${link}" from the main screen`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: link }).click();

    await expect(
      page.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();
    // The map data must be credited, and its privacy policy disclosed.
    await expect(page.locator(`a[href="${source}"]`)).toBeVisible();
    await expectAccessible(page);

    await page.getByRole("link", { name: "Travel Advisor" }).click();
    await expect(page.getByLabel("Tipo")).toBeVisible();
  });
}
