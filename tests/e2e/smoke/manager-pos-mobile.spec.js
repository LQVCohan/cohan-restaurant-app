import { expect, test } from "@playwright/test";
import { TEST_MENU_ITEMS, TEST_RESTAURANT } from "./fixtures.js";
import { installSmokeApiMocks } from "./graphqlMocks.js";

test("mobile POS keeps the draft while switching panels and opens the requested table", async ({ page }) => {
  page.setDefaultTimeout(8000);
  await page.setViewportSize({ width: 390, height: 844 });
  await installSmokeApiMocks(page, { authRole: "manager" });

  const restaurantId = TEST_RESTAURANT.id;
  const tables = [
    { id: "table-draft", code: "B01", status: "available" },
    { id: "table-request", code: "B02", status: "occupied" },
  ].map((table) => ({ ...table, __typename: "Table", restaurantId, capacity: 4, type: "standard" }));
  const dish = { ...TEST_MENU_ITEMS[0], __typename: "MenuItem" };
  const orderId = "order-request";
  const request = {
    orderId,
    orderCode: "POS-B02",
    tableCode: "B02",
    requestId: "request-payment",
    type: "PAYMENT_REQUEST",
    status: "ACKNOWLEDGED",
  };
  const requestedIds = [];
  let requestedRestaurantId = "another-restaurant";

  await page.route("**/graphql", async (route) => {
    const { operationName, variables } = route.request().postDataJSON();
    let data;
    switch (operationName) {
      case "Tables":
        data = { tables };
        break;
      case "MenuItems":
        data = { menuItems: [dish] };
        break;
      case "CustomerServiceRequests":
        data = { customerServiceRequests: variables.status === "ACKNOWLEDGED" ? [request] : [] };
        break;
      case "GetOrder":
        requestedIds.push(variables.id);
        data = {
          order: {
            id: orderId,
            restaurantId: requestedRestaurantId,
            tableCode: request.tableCode,
            orderCode: request.orderCode,
            orderType: "dine_in",
            items: [],
          },
        };
        break;
      case "ActiveTableSessionOrders":
        data = { activeTableSessionOrders: null };
        break;
      case "OrdersGroupedByTable":
        data = { ordersGroupedByTable: [] };
        break;
      default:
        return route.fallback();
    }
    await route.fulfill({ json: { data } });
  });

  await page.goto("/manager/dashboard/POS");
  const switcher = page.getByRole("navigation", { name: "Khu vực bán hàng" });
  const tableSwitch = switcher.getByRole("button", { name: "Bàn", exact: true });
  const menuSwitch = switcher.getByRole("button", { name: "Thực đơn", exact: true });
  const orderSwitch = switcher.getByRole("button", { name: /^Đơn/ });
  const tablesPanel = page.locator("#pos-panel-tables");
  const menuPanel = page.locator("#pos-panel-menu");
  const orderPanel = page.locator("#pos-panel-order");

  await expect(tableSwitch).toHaveAttribute("aria-pressed", "true");
  await expect(menuPanel).toBeHidden();
  await tablesPanel.getByText("B01", { exact: true }).click();

  await menuSwitch.focus();
  await page.keyboard.press("Enter");
  await expect(menuSwitch).toHaveAttribute("aria-pressed", "true");
  await expect(tablesPanel).toBeHidden();
  await menuPanel.getByRole("heading", { name: dish.name, exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Thêm vào đơn", exact: true }).click();
  await expect(orderSwitch).toContainText("1");
  await orderSwitch.click();
  await expect(orderPanel.getByText(dish.name, { exact: true })).toBeVisible();
  await tableSwitch.click();
  await orderSwitch.click();
  await expect(orderPanel.getByText(dish.name, { exact: true })).toBeVisible();
  const checkout = orderPanel.getByRole("button", { name: "Thanh toán", exact: true });
  await checkout.scrollIntoViewIfNeeded();
  await expect(checkout).toBeInViewport();

  await tableSwitch.click();
  await page.getByRole("button", { name: "Mở trung tâm thông báo POS" }).click();
  const notices = page.getByRole("dialog", { name: "Trung tâm thông báo POS" });
  const openPayment = notices.getByRole("button", { name: "Mở thanh toán", exact: true });
  await openPayment.click();
  await expect(page.getByText("Không tải được đơn thanh toán của nhà hàng này.", { exact: true })).toBeVisible();
  await expect(tableSwitch).toHaveAttribute("aria-pressed", "true");
  await expect(notices).toBeVisible();
  requestedRestaurantId = restaurantId;
  await openPayment.click();
  await expect(orderSwitch).toHaveAttribute("aria-pressed", "true");
  await expect(orderSwitch).toBeFocused();
  await expect(notices).toBeHidden();
  await expect(orderPanel.getByText(/B02/).first()).toBeVisible();
  expect(requestedIds).toEqual([orderId, orderId]);

  await page.setViewportSize({ width: 320, height: 640 });
  expect((await orderSwitch.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(orderPanel).toBeVisible();

  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(switcher).toBeVisible();
  await expect(orderPanel).toBeVisible();
  await expect(menuPanel).toBeHidden();

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(switcher).toBeHidden();
  await expect(tablesPanel).toBeVisible();
  await expect(menuPanel).toBeVisible();
  await expect(orderPanel).toBeVisible();
});
