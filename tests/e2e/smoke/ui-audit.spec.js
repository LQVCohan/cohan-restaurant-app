import { expect, test } from "@playwright/test";
import { installSmokeApiMocks } from "./graphqlMocks.js";

for (const path of ["/reservations", "/manager/reservation-changes"]) {
  test(`manager can open and reload ${path}`, async ({ page }) => {
    await installSmokeApiMocks(page, { authRole: "manager" });
    await page.goto(path);
    const heading = page.getByRole("heading", { name: "Yêu cầu đổi đặt bàn" });
    await expect(heading).toBeVisible();
    await expect(page).toHaveURL(/\/manager#reservation-changes$/);
    await page.reload();
    await expect(heading).toBeVisible();
  });
}

test("mobile category opens search with the chosen name", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await installSmokeApiMocks(page);
  await page.route("**/graphql", async (route) => {
    if (route.request().postDataJSON()?.operationName !== "TopGlobalCategories") {
      return route.fallback();
    }
    await route.fulfill({ json: { data: {
      topGlobalCategoriesByMenuItemCount: [
        { id: "pho", name: "Phở & bún", icon: null, menuItemCount: 3 },
      ],
    } } });
  });
  await page.goto("/");
  await page.locator(".categories__card").filter({ hasText: "Phở & bún" }).click();
  await expect(page.locator(".sp-search-bar input")).toHaveValue("Phở & bún");
});

test("login descriptions fit on narrow phones", async ({ page }) => {
  await installSmokeApiMocks(page);
  await page.goto("/login");
  const descriptions = page.locator(".auth-audience-grid small");
  await expect(descriptions).toHaveCount(2);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const description of await descriptions.all()) {
      await expect(description).toBeVisible();
      // Fractional line heights can round up in scrollHeight and down in clientHeight.
      await expect.poll(() => description.evaluate((el) =>
        el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight + 1,
      )).toBe(true);
    }
  }
});

test("empty cart instructions leave room for the assistant", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await installSmokeApiMocks(page, { authRole: "customer" });
  await page.goto("/cart");
  const assistant = page.locator(".ai-chatbot-toggle");
  const instructions = page.locator(".cart-page__empty p");
  await expect(assistant).toBeVisible();
  await expect(instructions).toBeVisible();
  const text = await instructions.boundingBox();
  const button = await assistant.boundingBox();
  expect(text.x + text.width).toBeLessThanOrEqual(button.x);
});
