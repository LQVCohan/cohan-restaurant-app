import { expect, test } from "@playwright/test";
import { installSmokeApiMocks } from "../smoke/graphqlMocks.js";
import { TEST_RESTAURANT } from "../smoke/fixtures.js";

test("searches saved count lines on a phone and stores the selected line", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await installSmokeApiMocks(page, { authRole: "manager" });
  const restaurantId = TEST_RESTAURANT.id;
  const warehouse = { id: "warehouse-1", restaurantId, name: "Kho chính", code: "MAIN", isDefault: true, address: null, isActive: true, createdAt: null, updatedAt: null };
  let count = {
    __typename: "InventoryCount", id: "count-1", restaurantId, warehouseId: warehouse.id, code: "IC-001",
    title: "Kiểm kê cuối kỳ", status: "draft", periodStart: "2026-12-01T00:00:00.000Z",
    periodEnd: "2026-12-03T00:00:00.000Z", note: "", createdAt: null, updatedAt: null,
    closedAt: null,
    lines: [
      { ingredientId: "rice", nameSnapshot: "Gạo tám", skuSnapshot: "GAO-01", unit: "kg", systemQty: 23, countedQty: null, variance: 0, note: "" },
      { ingredientId: "oil", nameSnapshot: "Dầu ăn", skuSnapshot: "DAU-02", unit: "l", systemQty: 10, countedQty: 9, variance: -1, note: "" },
    ],
  };
  const saved = [];
  await page.route("**/graphql", async (route) => {
    const { operationName, variables } = route.request().postDataJSON();
    let data;
    switch (operationName) {
      case "Ingredients": data = { ingredients: [] }; break;
      case "Warehouses": data = { warehouses: [warehouse] }; break;
      case "StockItems": data = { stockItems: [] }; break;
      case "StockMovements": data = { stockMovements: [] }; break;
      case "InventoryCounts": data = { inventoryCounts: [count] }; break;
      case "InventoryDocumentMovements": data = { inventoryDocumentMovements: [] }; break;
      case "UpdateInventoryCountLine": {
        const input = variables.input;
        saved.push(input);
        count = { ...count, lines: count.lines.map(line => line.ingredientId === input.ingredientId
          ? { ...line, countedQty: input.countedQty, variance: input.countedQty - line.systemQty, note: input.note || "" }
          : line) };
        data = { updateInventoryCountLine: count };
        break;
      }
      default: return route.fallback();
    }
    await route.fulfill({ json: { data } });
  });
  await page.goto("/manager#inventory");
  await page.getByRole("tab", { name: "Kiểm kê", exact: true }).click();
  await page.getByRole("button", { name: "Tiếp tục kiểm đếm" }).click();
  const group = page.getByRole("group", { name: "Lọc dòng kiểm kê" });
  const search = page.getByRole("searchbox", { name: "Tìm nguyên liệu kiểm kê" });
  await group.getByRole("button", { name: /^Có chênh lệch/ }).click();
  await expect(page.getByRole("spinbutton", { name: "Số thực tế Dầu ăn" })).toHaveValue("9");
  await expect(page.getByRole("spinbutton", { name: "Số thực tế Gạo tám" })).toHaveCount(0);
  await group.getByRole("button", { name: /^Chưa đếm/ }).click();
  await search.fill("Gao-01");
  const input = page.getByRole("spinbutton", { name: "Số thực tế Gạo tám" });
  await expect(input).toBeVisible();
  await page.setViewportSize({ width: 320, height: 640 });
  const uncounted = group.getByRole("button", { name: /^Chưa đếm/ });
  await expect(uncounted).toBeVisible();
  expect((await uncounted.boundingBox()).height).toBeGreaterThanOrEqual(44);
  const inputBounds = await input.boundingBox();
  expect(inputBounds.x).toBeGreaterThanOrEqual(0);
  expect(inputBounds.x + inputBounds.width).toBeLessThanOrEqual(320);
  await page.setViewportSize({ width: 390, height: 844 });
  await search.scrollIntoViewIfNeeded();
  await input.fill("0");
  await expect(input).toHaveValue("0");
  await page.getByRole("button", { name: "Lưu dòng", exact: true }).click();
  await expect(page.getByText("Không có dòng phù hợp.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Chốt kỳ và sang đối chiếu" })).toBeEnabled();
  expect(saved).toEqual([{ countId: "count-1", ingredientId: "rice", countedQty: 0, note: null }]);
});
