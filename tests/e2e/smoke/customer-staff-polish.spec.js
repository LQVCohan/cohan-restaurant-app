import { test, expect } from "@playwright/test";
import { TEST_RESTAURANT } from "./fixtures.js";
import { installSmokeApiMocks } from "./graphqlMocks.js";

test("linked menu uses the reservation time without fetching discovery lists", async ({ page }) => {
  await installSmokeApiMocks(page, { authRole: "customer" });
  const requests = [];
  await page.route("**/graphql", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    const payload = route.request().postDataJSON();
    requests.push(payload);
    if (payload.operationName !== "GetCustomerRestaurantById") return route.fallback();
    return route.fulfill({
      json: { data: { publicRestaurant: {
        ...TEST_RESTAURANT,
        reviewCount: 5,
        cuisineType: null,
        address: null,
      } } },
    });
  });
  const at = "2030-06-10T11:30:00.000Z";
  const id = TEST_RESTAURANT.id;
  await page.goto(`/cus-menu?restaurantId=${id}&returnTo=booking&serviceAt=${at}`);
  await expect(page.getByRole("main", { name: TEST_RESTAURANT.name })).toBeVisible();
  const names = requests.map(({ operationName }) => operationName);
  expect(names).not.toContain("GetCustomerRestaurants");
  expect(names).not.toContain("MyRestaurantFavoritesForMenu");
  expect(requests.find((op) => op.operationName === "GetCustomerRestaurantById").variables)
    .toMatchObject({ id, at });
});

test("empty checkout fits a narrow dark screen", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 320, height: 740 });
  await installSmokeApiMocks(page, { authRole: "customer" });
  await page.goto("/checkout");
  const card = page.locator(".checkout-empty-state__card");
  await expect(card).toBeVisible();
  await expect(card).toHaveCSS("background-color", "rgb(21, 34, 54)");
  await expect(card.locator("#checkout-blocked-message")).toHaveCSS("color", "rgb(239, 246, 255)");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("attendance totals fit in two rows on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await installSmokeApiMocks(page, { authRole: "server" });
  await page.goto("/staff/attendance");
  const totals = page.getByRole("region", { name: "Tóm tắt công trong ngày" });
  await expect(totals).toBeVisible();
  const cards = totals.getByRole("article");
  await expect(cards).toHaveCount(4);
  const rows = await cards.evaluateAll((items) =>
    items.map((item) => item.getBoundingClientRect().top),
  );
  expect(new Set(rows).size).toBe(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("a broken menu link lets a guest choose another restaurant on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await installSmokeApiMocks(page);
  const restaurant = {
    ...TEST_RESTAURANT,
    name: "Nhà hàng ẩm thực Việt Nam và đặc sản ba miền tại Thành phố Hồ Chí Minh",
    reviewCount: 12,
    address: null,
    cuisineType: null,
  };
  await page.route("**/graphql", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    const { operationName } = route.request().postDataJSON();
    if (operationName === "GetCustomerRestaurantById") {
      return route.fulfill({ json: { data: { publicRestaurant: null } } });
    }
    if (operationName === "GetCustomerRestaurants") {
      const publicRestaurants = { edges: [{ node: restaurant }] };
      return route.fulfill({ json: { data: { publicRestaurants } } });
    }
    return route.fallback();
  });
  await page.goto("/cus-menu?restaurantId=missing");
  await expect(page.getByText("Không tìm thấy nhà hàng trong liên kết này.")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole("button", { name: `Xem thực đơn ${restaurant.name}` }).click();
  await expect(page.getByRole("main", { name: restaurant.name })).toBeVisible();
  await expect(page).toHaveURL(/\/cus-menu$/);
});
