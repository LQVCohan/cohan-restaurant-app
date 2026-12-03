import { expect, test } from "@playwright/test";
import { TEST_MENU_ITEMS, TEST_RESTAURANT } from "./fixtures.js";
import { installSmokeApiMocks } from "./graphqlMocks.js";

test.use({ hasTouch: true });

test("mobile POS keeps the draft while switching panels and opens the requested table", async ({ page }) => {
  page.setDefaultTimeout(8000);
  await page.setViewportSize({ width: 390, height: 844 });
  await installSmokeApiMocks(page, { authRole: "manager" });

  const restaurantId = TEST_RESTAURANT.id;
  const tables = [
    { id: "table-draft", code: "B01", status: "available" },
    { id: "table-request", code: "B02", status: "occupied" },
  ].map((table) => ({ ...table, __typename: "Table", restaurantId, capacity: 4, type: "standard" }));
  const multiple = { ...TEST_MENU_ITEMS[0], __typename: "MenuItem" };
  const dish = { ...multiple, id: "test-portion", name: "Cơm gà", servingVariants: [multiple.servingVariants[0]] };
  const weighted = {
    ...multiple,
    id: "test-weight",
    name: "Cá cân ký",
    servingVariants: [{ key: "kg", name: "Cân ký", mode: "BY_WEIGHT", sellUnit: "kg", price: 200000 }],
  };
  const unavailable = { ...dish, id: "test-sold-out", name: "Cơm sườn", inventoryStatus: "OUT_OF_STOCK" };
  const unpriced = { ...dish, id: "test-unpriced", name: "Canh bí", basePrice: null, servingVariants: [] };
  const free = { ...unpriced, id: "test-free", name: "Trà đá", basePrice: 0, defaultServingKey: "portion" };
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
  let savedOrder;
  const submissions = [];
  let rejectFirstSave;
  const rejectedSaveGate = new Promise((resolve) => { rejectFirstSave = resolve; });

  await page.route("**/graphql", async (route) => {
    const { operationName, variables } = route.request().postDataJSON();
    let data;
    switch (operationName) {
      case "Tables":
        data = { tables };
        break;
      case "MenuItems":
        data = { menuItems: [dish, multiple, weighted, unavailable, unpriced, free] };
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
      case "CreateOrderForTable": {
        const { input } = variables;
        submissions.push(input);
        if (submissions.length === 1) {
          await rejectedSaveGate;
          return route.fulfill({ json: { errors: [{ message: "Kho vừa hết nguyên liệu." }] } });
        }
        savedOrder = {
          __typename: "Order",
          id: "saved-pos-b01",
          orderCode: "POS-B01",
          restaurantId,
          tableCode: input.tableCode,
          orderType: "dine_in",
          currentStatus: "pending",
          items: input.items.map((item, index) => ({ ...item, _id: `saved-line-${index}`, status: "preparing" })),
        };
        data = { createOrderForTable: { isNewOrder: true, order: savedOrder } };
        break;
      }
      case "ActiveTableSessionOrders":
        data = {
          activeTableSessionOrders: savedOrder && variables.tableId === tables[0].id
            ? {
                tableId: tables[0].id,
                tableCode: tables[0].code,
                session: { id: "session-b01", orderCode: savedOrder.orderCode },
                orders: [savedOrder],
              }
            : null,
        };
        break;
      case "SetTableStatus":
        data = { setTableStatus: { __typename: "Table", id: tables[0].id, status: "occupied" } };
        break;
      case "OrdersGroupedByTable":
        data = {
          ordersGroupedByTable: savedOrder && variables.tableCode === tables[0].code
            ? [{
                orderCode: savedOrder.orderCode,
                tableId: tables[0].id,
                tableCode: tables[0].code,
                latestStatus: savedOrder.currentStatus,
                orders: [savedOrder],
              }]
            : [],
        };
        break;
      default:
        return route.fallback();
    }
    await route.fulfill({ json: { data } });
  });

  await page.goto("/manager/dashboard/POS", { waitUntil: "domcontentloaded" });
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
  const add = menuPanel.getByRole("button", { name: `Thêm món ${dish.name}`, exact: true });
  await expect(add).toBeVisible();
  const addBounds = await add.boundingBox();
  expect(addBounds.width).toBeGreaterThanOrEqual(44);
  expect(addBounds.height).toBeGreaterThanOrEqual(44);
  await add.tap();
  await expect(orderSwitch).toContainText("1");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const multipleChoice = menuPanel.getByRole("button", { name: `Chọn món ${multiple.name}`, exact: true });
  await multipleChoice.focus();
  await page.keyboard.press("Space");
  const variantDialog = page.getByRole("dialog", { name: multiple.name, exact: true });
  await expect(variantDialog).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(variantDialog.getByRole("button", { name: "Thêm vào đơn", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(variantDialog.getByRole("button", { name: "Đóng tùy chọn món", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(multipleChoice).toBeFocused();

  const soldOutCard = menuPanel.locator(`[data-menu-id="${unavailable.id}"]`);
  await expect(soldOutCard.getByText("Hết món", { exact: true })).toBeVisible();
  await expect(soldOutCard.getByRole("button")).toHaveCount(0);

  const unpricedCard = menuPanel.locator(`[data-menu-id="${unpriced.id}"]`);
  await expect(unpricedCard.getByText("Chưa có giá", { exact: true })).toBeVisible();
  await expect(unpricedCard.getByRole("button", { name: /^Thêm món/ })).toHaveCount(0);
  await unpricedCard.getByRole("button", { name: `Chọn món ${unpriced.name}`, exact: true }).tap();
  const unpricedDialog = page.getByRole("dialog", { name: unpriced.name, exact: true });
  await expect(unpricedDialog.getByRole("button", { name: "Thêm vào đơn", exact: true })).toBeDisabled();
  await unpricedDialog.getByRole("button", { name: "Đóng tùy chọn món", exact: true }).tap();
  await expect(menuPanel.getByRole("button", { name: `Thêm món ${free.name}`, exact: true })).toBeVisible();

  const weightChoice = menuPanel.getByRole("button", { name: `Chọn món ${weighted.name}`, exact: true });
  await weightChoice.tap();
  const weightDialog = page.getByRole("dialog", { name: weighted.name, exact: true });
  await expect(weightDialog).toBeVisible();
  await expect(orderSwitch).toContainText("1");
  await weightDialog.getByRole("textbox", { name: "Số lượng (Kg)" }).fill("0,6");
  await weightDialog.getByRole("button", { name: "Thêm vào đơn", exact: true }).tap();
  await expect(orderSwitch).toContainText("2");
  await orderSwitch.click();
  await expect(orderPanel.getByText(dish.name, { exact: true })).toBeVisible();
  await tableSwitch.click();
  await orderSwitch.click();
  await expect(orderPanel.getByText(dish.name, { exact: true })).toBeVisible();
  await expect(orderPanel.getByText(weighted.name, { exact: true })).toBeVisible();
  const draftWeight = orderPanel.getByRole("textbox", { name: `Khối lượng món ${weighted.name} (kg)` });
  await expect(draftWeight).toHaveValue("0.6");
  await orderPanel.getByRole("button", { name: `Giảm khối lượng món ${weighted.name}` }).tap();
  await expect(draftWeight).toHaveValue("0.5");
  await orderPanel.getByRole("button", { name: `Tăng khối lượng món ${weighted.name}` }).tap();
  await expect(draftWeight).toHaveValue("0.6");
  await draftWeight.fill("0,7");
  await draftWeight.press("Enter");
  await expect(draftWeight).toHaveValue("0.7");
  await draftWeight.fill("0");
  await draftWeight.press("Tab");
  await expect(draftWeight).toHaveValue("0.7");
  await draftWeight.fill("1,2");
  await draftWeight.press("Escape");
  await expect(draftWeight).toHaveValue("0.7");
  await orderPanel.getByRole("button", { name: `Tăng số phần món ${dish.name}` }).tap();
  await expect(orderPanel.getByRole("spinbutton", { name: `Số phần món ${dish.name}` })).toHaveValue("2");
  const checkout = orderPanel.getByRole("button", { name: "Thanh toán", exact: true });
  await checkout.scrollIntoViewIfNeeded();
  await expect(checkout).toBeInViewport();
  await expect(checkout).toBeDisabled();
  await expect(checkout).toHaveAccessibleDescription("Lưu các món mới trước khi thanh toán.");

  const saveDraft = orderPanel.getByRole("button", { name: "Lưu", exact: true });
  const confirmation = page.getByRole("dialog", { name: "Xác nhận lưu đơn" });
  await saveDraft.focus();
  await page.keyboard.press("Enter");
  await expect(confirmation.getByText("Bàn B01")).toBeVisible();
  await expect(confirmation.getByText("0,7 kg", { exact: true })).toBeVisible();
  await expect(confirmation.getByText("2 phần", { exact: true })).toBeVisible();
  const cancelSave = confirmation.getByRole("button", { name: "Quay lại" });
  await expect(cancelSave).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(confirmation).toBeHidden();
  await expect(saveDraft).toBeFocused();
  expect(submissions).toHaveLength(0);

  await page.setViewportSize({ width: 320, height: 640 });
  await saveDraft.tap();
  const confirmSave = confirmation.getByRole("button", { name: "Lưu đơn", exact: true });
  await expect(confirmSave).toBeInViewport();
  await confirmSave.tap();
  await expect(confirmation.getByRole("button", { name: "Đang lưu…" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(confirmation).toBeVisible();
  expect(submissions).toHaveLength(1);
  rejectFirstSave();
  await expect(confirmation.getByRole("alert")).toHaveText("Kho vừa hết nguyên liệu.");
  await expect(confirmation.getByText("0,7 kg", { exact: true })).toBeVisible();

  await confirmSave.tap();
  await expect(confirmation).toBeHidden();
  await expect(orderPanel.getByText(/Đã gửi bếp/)).toBeVisible();
  await expect(checkout).toBeDisabled();
  await expect(checkout).toHaveAccessibleDescription("Chờ phục vụ xong các món trước khi thanh toán.");
  expect(submissions).toHaveLength(2);
  expect(submissions[1]).toMatchObject({
    restaurantId,
    tableCode: "B01",
    items: expect.arrayContaining([
      expect.objectContaining({ dishId: weighted.id, weightGrams: 700, servingKey: "kg" }),
      expect.objectContaining({ dishId: dish.id, quantity: 2 }),
    ]),
  });

  await page.setViewportSize({ width: 390, height: 844 });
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

  savedOrder = {
    ...savedOrder,
    currentStatus: "served",
    items: savedOrder.items.map((item) => ({ ...item, status: "served" })),
  };
  await tableSwitch.click();
  await tablesPanel.getByText("B01", { exact: true }).tap();
  await orderSwitch.click();
  await expect(checkout).toBeEnabled();
  await expect(checkout).not.toHaveAttribute("aria-describedby");
  await checkout.tap();
  const checkoutDialog = page.getByRole("dialog").filter({ hasText: /Thanh Toán Hóa Đơn/i });
  await expect(checkoutDialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(checkoutDialog).toBeHidden();
  expect(submissions).toHaveLength(2);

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
