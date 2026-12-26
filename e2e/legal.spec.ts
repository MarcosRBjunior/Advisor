import { expect, expectAccessible, test } from "./fixtures";

for (const { link, title, googleDocument } of [
  {
    link: "Privacidade",
    title: "Privacidade",
    googleDocument: "https://policies.google.com/privacy",
  },
  {
    link: "Termos de uso",
    title: "Termos de uso",
    googleDocument: "https://policies.google.com/terms",
  },
]) {
  test(`opens "${link}" from the main screen`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: link }).click();

    await expect(
      page.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();
    // Google requires these documents to refer to its own.
    await expect(page.locator(`a[href="${googleDocument}"]`)).toBeVisible();
    await expectAccessible(page);

    await page.getByRole("link", { name: "Travel Advisor" }).click();
    await expect(page.getByLabel("Tipo")).toBeVisible();
  });
}
