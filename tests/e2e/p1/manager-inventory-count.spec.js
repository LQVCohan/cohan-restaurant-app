import { expect, test } from "@playwright/test";
import { installSmokeApiMocks } from "../smoke/graphqlMocks.js";
import { TEST_RESTAURANT } from "../smoke/fixtures.js";

async function openInventoryAudit(page, {
  status = "draft",
  documents = [],
  initialStock = [],
  showAudit = true,
  extraWarehouses = [],
  extraIngredients = [],
  warehouseUpdateError = null,
  warehouseRetirementError = null,
  rejectFirstReceiptFor = null,
  loseFirstReceiptResponseFor = null,
} = {}) {
  await installSmokeApiMocks(page, { authRole: "manager" });
  const restaurantId = TEST_RESTAURANT.id;
  let warehouse = { __typename: "Warehouse", id: "warehouse-1", restaurantId, name: "Kho chính", code: "MAIN", isDefault: true, address: null, isActive: true, createdAt: null, updatedAt: null };
  let count = {
    __typename: "InventoryCount", id: "count-1", restaurantId, warehouseId: warehouse.id, code: "IC-001",
    title: "Kiểm kê cuối kỳ", status, periodStart: "2026-12-01T00:00:00.000Z",
    periodEnd: "2026-12-03T00:00:00.000Z", note: "", createdAt: null, updatedAt: null,
    closedAt: null,
    lines: [
      { ingredientId: "rice", nameSnapshot: "Gạo tám", skuSnapshot: "GAO-01", unit: "kg", systemQty: 23, countedQty: null, variance: 0, note: "" },
      { ingredientId: "oil", nameSnapshot: "Dầu ăn", skuSnapshot: "DAU-02", unit: "l", systemQty: 10, countedQty: 9, variance: -1, note: "" },
    ],
  };
  let stock = initialStock;
  let currencySettings = {
    __typename: "Restaurant", id: restaurantId, defaultCurrency: "VND", manualUsdToVndRate: 26000,
  };
  const received = [];
  const appliedReceipts = [];
  const saved = [];
  const savedDocuments = [];
  const documentQueries = [];
  const currencyUpdates = [];
  const warehouseUpdates = [];
  const retiredWarehouseIds = new Set();
  const deletedIngredientIds = new Set();
  await page.route("**/graphql", async (route) => {
    const { operationName, variables } = route.request().postDataJSON();
    let data;
    switch (operationName) {
      case "Ingredients": {
        const search = String(variables.search || "").toLowerCase();
        const ingredients = [
          { id: "rice", name: "Gạo tám", sku: "GAO-01", baseUnit: "kg", minStock: 5, conversions: [] },
          { id: "oil", name: "Dầu ăn", sku: "DAU-02", baseUnit: "l", minStock: 5, conversions: [] },
          ...extraIngredients,
        ];
        data = {
          ingredients: ingredients.filter(({ id, name, sku }) =>
            !deletedIngredientIds.has(id) && `${name} ${sku}`.toLowerCase().includes(search),
          ).slice(0, variables.limit ?? 100),
        };
        break;
      }
      case "DeleteIngredient":
        deletedIngredientIds.add(variables.id);
        data = { deleteIngredient: true };
        break;
      case "Warehouses":
        data = {
          warehouses: [warehouse, ...extraWarehouses.map((extra) => ({ ...warehouse, ...extra }))]
            .filter(({ id }) => !retiredWarehouseIds.has(id)),
        };
        break;
      case "DeleteWarehouse":
        if (warehouseRetirementError) {
          return route.fulfill({ json: { errors: [warehouseRetirementError] } });
        }
        retiredWarehouseIds.add(variables.id);
        data = { deleteWarehouse: true };
        break;
      case "UpdateWarehouse": {
        warehouseUpdates.push(variables.input);
        if (warehouseUpdateError && warehouseUpdates.length === 1) {
          return route.fulfill({ json: { errors: [warehouseUpdateError] } });
        }
        warehouse = { ...warehouse, ...variables.input };
        data = { updateWarehouse: warehouse };
        break;
      }
      case "RestaurantCurrencySettings": data = { restaurant: currencySettings }; break;
      case "UpdateRestaurantCurrency": {
        currencyUpdates.push(variables);
        currencySettings = { ...currencySettings, ...variables.input };
        data = { updateRestaurant: currencySettings };
        break;
      }
      case "StockItems": {
        const { ingredientIds, limit = 200 } = variables;
        const rows = ingredientIds?.length ? stock.filter(({ ingredientId }) => ingredientIds.includes(ingredientId)) : stock;
        data = { stockItems: rows.slice(0, limit) };
        break;
      }
      case "ReceiveStock": {
        received.push(variables);
        if (variables.ingredientId === rejectFirstReceiptFor) {
          rejectFirstReceiptFor = null;
          return route.fulfill({ json: { errors: [{ message: "Receipt rejected" }] } });
        }
        const previous = stock.find(({ ingredientId }) => ingredientId === variables.ingredientId);
        if (variables.receiptKey && appliedReceipts.some(({ receiptKey }) => receiptKey === variables.receiptKey)) {
          data = { receiveStock: previous };
          break;
        }
        const item = {
          __typename: "StockItem", id: `stock-${variables.ingredientId}`,
          restaurantId, warehouseId: variables.warehouseId, ingredientId: variables.ingredientId,
          onHand: (previous?.onHand ?? 0) + variables.qty, reserved: 0, batches: [], updatedAt: count.periodEnd,
        };
        stock = [...stock.filter(({ ingredientId }) => ingredientId !== variables.ingredientId), item];
        appliedReceipts.push(variables);
        if (variables.ingredientId === loseFirstReceiptResponseFor) {
          loseFirstReceiptResponseFor = null;
          return route.abort("connectionreset");
        }
        data = { receiveStock: item };
        break;
      }
      case "StockMovements": data = { stockMovements: [] }; break;
      case "InventoryCounts": data = { inventoryCounts: [count] }; break;
      case "InventoryDocumentMovements":
        documentQueries.push(variables);
        data = { inventoryDocumentMovements: documents };
        break;
      case "ReconcileStockMovementDocument": {
        const input = variables.input;
        savedDocuments.push(input);
        const movement = documents.find(({ id }) => id === input.movementId);
        movement.meta = {
          ...movement.meta,
          documentStatus: input.status,
          documentNo: input.documentNo,
          documentNote: input.note,
        };
        data = { reconcileStockMovementDocument: {
          __typename: "StockMovement", id: movement.id, meta: movement.meta, updatedAt: count.periodEnd,
        } };
        break;
      }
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
  if (showAudit) await page.getByRole("tab", { name: "Kiểm kê", exact: true }).click();
  return { saved, savedDocuments, documentQueries, warehouse, count, received, appliedReceipts, currencyUpdates, warehouseUpdates };
}

test("searches saved count lines on a phone and stores the selected line", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { saved } = await openInventoryAudit(page);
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
  const uncountedHeight = (await uncounted.boundingBox()).height;
  expect(Math.round(uncountedHeight * 100) / 100).toBeGreaterThanOrEqual(44);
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

test("filters and reconciles a discrepant document without losing the draft", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const movements = Array.from({ length: 12 }, (_, index) => ({
    __typename: "StockMovement",
    id: `movement-${index}`,
    warehouseId: "warehouse-1",
    ingredientId: index === 10 ? "oil" : "rice",
    type: "inbound",
    qty: 1,
    reason: "",
    createdAt: "2026-12-02T01:00:00.000Z",
    meta: {
      documentNo: `PH-${index}`,
      documentStatus: index === 11 ? "matched" : index === 10 ? "mismatch" : undefined,
    },
  }));
  const { savedDocuments, documentQueries, warehouse, count } = await openInventoryAudit(page, {
    status: "closed",
    documents: movements,
  });
  await page.getByRole("button", { name: "Mở đối chiếu" }).click();
  const region = page.getByRole("region", { name: "Đối chiếu chứng từ" });
  const status = region.getByRole("combobox", { name: "Lọc trạng thái chứng từ" });
  const search = region.getByRole("searchbox", { name: "Tìm chứng từ theo số phiếu hoặc nguyên liệu" });
  await expect(status).toHaveValue("outstanding");
  await expect(region.getByRole("article")).toHaveCount(10);
  await region.getByRole("button", { name: "Sau", exact: true }).click();
  const row = region.getByRole("article").filter({ hasText: "Dầu ăn" });
  await expect(row).toHaveCount(1);

  await search.fill("Dầu ăn");
  await status.selectOption("mismatch");
  await expect(row.getByText("Lệch chứng từ", { exact: true }).first()).toBeVisible();
  await search.fill("ph-10");
  const documentNumber = row.getByRole("textbox", { name: "Số phiếu" });
  await documentNumber.fill("PH-10-A");
  await row.getByRole("textbox", { name: "Ghi chú" }).fill("Khớp phiếu nhập");
  await row.getByRole("combobox", { name: "Trạng thái", exact: true }).selectOption("matched");
  await search.fill("không tồn tại");
  await expect(region.getByText("Không có chứng từ phù hợp")).toBeVisible();
  await search.fill("ph-10");
  await expect(documentNumber).toHaveValue("PH-10-A");
  await expect(row.locator(".inv-doc-status")).toHaveText("Lệch chứng từ");

  const save = row.getByRole("button", { name: "Lưu đối chiếu" });
  const bounds = await save.boundingBox();
  expect(bounds.height).toBeGreaterThanOrEqual(44);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  await save.click();
  await expect(region.getByText("Đã lưu kết quả đối chiếu chứng từ.")).toBeVisible();
  await expect(row).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await status.selectOption("matched");
  await expect(row.locator(".inv-doc-status")).toHaveText("Khớp chứng từ");
  expect(savedDocuments).toEqual([{
    movementId: "movement-10", documentNo: "PH-10-A", status: "matched", note: "Khớp phiếu nhập",
  }]);
  expect(documentQueries[0]).toMatchObject({
    restaurantId: TEST_RESTAURANT.id,
    warehouseId: warehouse.id,
    dateFrom: count.periodStart,
    dateTo: count.periodEnd,
  });
});

test.describe("mobile warehouse actions", () => {
  test.use({ hasTouch: true });

  test("moves keyboard focus into warehouse management and returns it on dismissal", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openInventoryAudit(page, { showAudit: false });

    const trigger = page.getByRole("button", { name: "Quản lý 1 kho hiện tại" });
    const dialog = page.getByRole("dialog", { name: "Quản lý danh sách kho" });
    const close = dialog.getByRole("button", { name: "Đóng quản lý kho" });
    const add = dialog.getByRole("button", { name: "Thêm kho" });

    await trigger.press("Enter");
    await expect(close).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(add).toBeFocused();
    await page.locator(".warehouse-filter-row__manage").evaluate((button) => button.focus());
    await expect(add).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(close).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    await trigger.press("Enter");
    await expect(dialog).toBeVisible();
    await dialog.tap({ position: { x: 4, y: 4 } });
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("scrolls to save a warehouse edit on a short screen while keeping close reachable", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 420 });
    const { warehouse, warehouseUpdates } = await openInventoryAudit(page, { showAudit: false });

    await page.getByRole("button", { name: "Quản lý 1 kho hiện tại" }).tap();
    const dialog = page.getByRole("dialog", { name: "Quản lý danh sách kho" });
    const close = dialog.getByRole("button", { name: "Đóng quản lý kho" });
    const add = dialog.getByRole("button", { name: "Thêm kho" });
    await add.press("Enter");
    await dialog.getByRole("button", { name: "Hủy", exact: true }).press("Enter");
    await expect(add).toBeFocused();

    const edit = dialog.getByRole("button", { name: "Sửa kho Kho chính" });
    await edit.tap();
    const initialClose = await close.boundingBox();
    const name = dialog.getByRole("textbox", { name: "Tên kho *", exact: true });
    await name.fill("   ");
    await dialog.getByLabel("Vị trí / địa chỉ").fill("Tầng 2");

    const save = dialog.getByRole("button", { name: "Lưu thay đổi" });
    await save.scrollIntoViewIfNeeded();
    await expect(save).toBeInViewport({ ratio: 1 });
    await expect(close).toBeInViewport({ ratio: 1 });
    expect(Math.abs((await close.boundingBox()).y - initialClose.y)).toBeLessThan(2);
    await save.tap();

    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAccessibleDescription("Vui lòng nhập tên kho.");
    expect(warehouseUpdates).toHaveLength(0);
    await name.fill("Kho chính");
    await expect(dialog.getByRole("alert")).toHaveCount(0);
    await expect(dialog.getByLabel("Vị trí / địa chỉ")).toHaveValue("Tầng 2");
    await save.tap();

    await expect(dialog.getByRole("status")).toHaveText("Đã cập nhật thông tin kho.");
    await expect(edit).toBeFocused();
    await expect(dialog.getByText("MAIN · Tầng 2", { exact: true })).toBeVisible();
    expect(warehouseUpdates).toEqual([
      { id: warehouse.id, name: "Kho chính", code: "MAIN", address: "Tầng 2" },
    ]);
    await close.tap();
    await expect(dialog).toBeHidden();
  });

  test("shows a warehouse save error by the button and retries with the same draft", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 420 });
    const { warehouse, warehouseUpdates } = await openInventoryAudit(page, {
      showAudit: false,
      warehouseUpdateError: { message: "Temporary update failure" },
    });
    await page.getByRole("button", { name: "Quản lý 1 kho hiện tại" }).tap();
    const dialog = page.getByRole("dialog", { name: "Quản lý danh sách kho" });
    const edit = dialog.getByRole("button", { name: "Sửa kho Kho chính" });
    await edit.tap();
    const address = dialog.getByLabel("Vị trí / địa chỉ");
    await address.fill("Khu sơ chế");

    const save = dialog.getByRole("button", { name: "Lưu thay đổi" });
    await save.tap();
    const error = dialog.getByRole("alert");
    await expect(error).toBeInViewport({ ratio: 1 });
    await expect(save).toBeInViewport({ ratio: 1 });
    await expect(error).toHaveText("Không thể cập nhật kho. Vui lòng thử lại.");
    await expect(save).toHaveAccessibleDescription("Không thể cập nhật kho. Vui lòng thử lại.");
    await expect(save).toBeFocused();
    await expect(address).toHaveValue("Khu sơ chế");

    await save.press("Enter");
    await expect(dialog.getByRole("status")).toHaveText("Đã cập nhật thông tin kho.");
    await expect(error).toHaveCount(0);
    await expect(dialog.getByText("MAIN · Khu sơ chế", { exact: true })).toBeVisible();
    await expect(edit).toBeFocused();
    const input = { id: warehouse.id, name: "Kho chính", code: "MAIN", address: "Khu sơ chế" };
    expect(warehouseUpdates).toEqual([input, input]);
  });

  test("shows a duplicate warehouse name at the field and saves the corrected draft", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 420 });
    const { warehouse, warehouseUpdates } = await openInventoryAudit(page, {
      showAudit: false,
      warehouseUpdateError: {
        message: "Tên kho đã tồn tại trong nhà hàng này.",
        extensions: { code: "DUPLICATE_WAREHOUSE_NAME" },
      },
    });
    await page.getByRole("button", { name: "Quản lý 1 kho hiện tại" }).tap();
    const dialog = page.getByRole("dialog", { name: "Quản lý danh sách kho" });
    await dialog.getByRole("button", { name: "Sửa kho Kho chính" }).tap();
    const name = dialog.getByRole("textbox", { name: "Tên kho *", exact: true });
    const code = dialog.getByLabel("Mã kho", { exact: true });
    const address = dialog.getByLabel("Vị trí / địa chỉ");
    await name.fill("Kho lạnh");
    await code.fill("PREP");
    await address.fill("Khu sơ chế");

    const save = dialog.getByRole("button", { name: "Lưu thay đổi" });
    await save.tap();
    const error = dialog.getByRole("alert");
    await expect(name).toHaveAccessibleDescription("Tên kho đã tồn tại trong nhà hàng này. Hãy nhập tên khác.");
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(error).toBeInViewport({ ratio: 1 });
    await expect(code).toHaveValue("PREP");
    await expect(address).toHaveValue("Khu sơ chế");

    await name.fill("Kho sơ chế");
    await expect(error).toHaveCount(0);
    await save.tap();
    await expect(dialog.getByRole("status")).toHaveText("Đã cập nhật thông tin kho.");
    await expect(dialog.getByRole("button", { name: "Sửa kho Kho sơ chế" })).toBeFocused();
    const values = { id: warehouse.id, code: "PREP", address: "Khu sơ chế" };
    expect(warehouseUpdates).toEqual([
      { ...values, name: "Kho lạnh" },
      { ...values, name: "Kho sơ chế" },
    ]);
  });

  test("explains a blocked warehouse retirement next to the affected row", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 420 });
    const { warehouse } = await openInventoryAudit(page, {
      showAudit: false,
      extraWarehouses: [{ id: "warehouse-2", name: "Kho lạnh", code: "COLD" }],
      warehouseRetirementError: {
        message: "Warehouse still holds stock",
        extensions: { code: "WAREHOUSE_HAS_STOCK" },
      },
    });
    await page.getByRole("button", { name: "Quản lý 2 kho hiện tại" }).tap();
    const management = page.getByRole("dialog", { name: "Quản lý danh sách kho" });
    const row = management.getByRole("article").filter({ hasText: "Kho chính" });
    const retire = row.getByRole("button", { name: "Ngừng sử dụng kho Kho chính" });
    const edit = row.getByRole("button", { name: "Sửa kho Kho chính" });
    await expect(retire).toBeEnabled();
    const rowBounds = await row.boundingBox();
    const editBounds = await edit.boundingBox();
    const retireBounds = await retire.boundingBox();
    expect(editBounds.x).toBeGreaterThanOrEqual(rowBounds.x);
    expect(retireBounds.x + retireBounds.width).toBeLessThanOrEqual(rowBounds.x + rowBounds.width);
    const retirementRequests = [];
    page.on("request", (request) => {
      if (request.url().endsWith("/graphql") && request.postDataJSON()?.operationName === "DeleteWarehouse") {
        retirementRequests.push(request.postDataJSON().variables);
      }
    });

    const confirmation = page.getByRole("alertdialog", { name: "Ngừng sử dụng kho?" });
    const cancel = confirmation.getByRole("button", { name: "Hủy", exact: true });
    await retire.press("Enter");
    await expect(confirmation).toHaveAccessibleDescription("Kho chính · MAIN sẽ rời danh sách kho đang hoạt động.");
    await expect(cancel).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(confirmation).toBeHidden();
    await expect(retire).toBeFocused();
    expect(retirementRequests).toEqual([]);

    await retire.tap();
    await cancel.tap();
    await expect(confirmation).toBeHidden();
    await expect(retire).toBeFocused();
    expect(retirementRequests).toEqual([]);

    await retire.tap();
    const confirm = confirmation.getByRole("button", { name: "Ngừng sử dụng", exact: true });
    await expect(confirm).toBeInViewport({ ratio: 1 });
    await confirm.tap();
    await expect(confirmation).toBeHidden();
    expect(retirementRequests).toEqual([{ id: warehouse.id }]);
    const notice = row.getByRole("alert");
    await expect(notice).toHaveText("Kho còn tồn hoặc hàng đang được giữ. Hãy chuyển hoặc xử lý hết hàng trước.");
    await expect(notice).toBeInViewport({ ratio: 0.99 });
    await expect(retire).toHaveAccessibleDescription(await notice.innerText());
    await expect(management.getByRole("article")).toHaveCount(2);
  });

  test("announces the active warehouse after retiring a warehouse", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 420 });
    await openInventoryAudit(page, {
      showAudit: false,
      extraWarehouses: [
        { id: "warehouse-2", name: "Kho lạnh", code: "COLD" },
        { id: "warehouse-3", name: "Kho sơ chế", code: "PREP" },
      ],
    });
    const warehouseSelect = page.getByRole("combobox", { name: "Kho hàng", exact: true });
    await warehouseSelect.selectOption("warehouse-3");
    await page.getByRole("button", { name: "Quản lý 3 kho hiện tại" }).tap();
    const management = page.getByRole("dialog", { name: "Quản lý danh sách kho" });
    const confirm = page.getByRole("alertdialog").getByRole("button", { name: "Ngừng sử dụng", exact: true });
    const result = management.getByRole("status");

    await management.getByRole("button", { name: "Ngừng sử dụng kho Kho chính" }).tap();
    await confirm.tap();
    await expect(result).toHaveText("Đã ngừng sử dụng kho “Kho chính”. Kho đang chọn là “Kho sơ chế”.");
    await expect(result).toBeFocused();
    await expect(management.getByRole("button", { name: /Kho sơ chế.*Đang chọn/ })).toHaveAttribute("aria-pressed", "true");

    await management.getByRole("button", { name: "Ngừng sử dụng kho Kho sơ chế" }).tap();
    await confirm.tap();
    await expect(result).toHaveText("Đã ngừng sử dụng kho “Kho sơ chế”. Kho đang chọn là “Kho lạnh”.");
    await expect(result).toBeFocused();
    await expect(management.getByRole("article")).toHaveCount(1);
    await management.getByRole("button", { name: "Đóng quản lý kho" }).tap();
    await expect(warehouseSelect).toHaveValue("warehouse-2");
  });

  test("includes older stock for the ingredients in the warehouse overview", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const makeStock = (ingredientId, onHand, reserved = 0) => ({
      __typename: "StockItem", id: `stock-${ingredientId}`, warehouseId: "warehouse-1",
      ingredientId, onHand, reserved, batches: [], updatedAt: null,
    });
    const stockQueries = [];
    page.on("request", (request) => {
      if (request.url().endsWith("/graphql") && request.postDataJSON()?.operationName === "StockItems") {
        stockQueries.push(request.postDataJSON().variables);
      }
    });
    await openInventoryAudit(page, {
      showAudit: false,
      initialStock: [
        ...Array.from({ length: 200 }, (_, index) => makeStock(`other-${index}`, 10)),
        makeStock("rice", 10, 2),
      ],
    });

    const warning = page.getByRole("button", { name: "1 nguyên liệu cần bổ sung" });
    await expect(warning).toBeVisible();
    expect(stockQueries).toContainEqual(expect.objectContaining({
      warehouseId: "warehouse-1", ingredientIds: ["rice", "oil"], limit: 200,
    }));
    await warning.tap();
    const list = page.getByRole("list", { name: "Nguyên liệu cần bổ sung" });
    await expect(list.getByRole("listitem")).toHaveCount(1);
    await expect(list.getByText("Dầu ăn")).toBeVisible();
    const tabs = page.getByRole("tablist", { name: "Nhóm chức năng kho" }).getByRole("tab");
    await expect(tabs).toHaveCount(4);
    const allTabsFit = await tabs.evaluateAll((items) => items.every((item) => {
      const { left, right, height } = item.getBoundingClientRect();
      return left >= 0 && right <= window.innerWidth && height >= 44;
    }));
    expect(allTabsFit).toBe(true);

    const auditTab = page.getByRole("tab", { name: "Kiểm kê", exact: true });
    await auditTab.tap();
    await expect(auditTab).toHaveAttribute("aria-selected", "true");
    await expect(list).toBeHidden();
    await expect.poll(() => stockQueries.some(({ warehouseId, ingredientIds, limit }) =>
      warehouseId === "warehouse-1" && ingredientIds === undefined && limit === 200,
    )).toBe(true);
    await expect(warning).toBeVisible();
  });

  test("describes the scope of the warehouse overview on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const extraIngredients = Array.from({ length: 199 }, (_, index) => ({
      id: `extra-${index}`, name: `Nguyên liệu ${index}`,
      sku: `NL-${index}`, baseUnit: "kg", minStock: 5, conversions: [],
    }));
    const lookup = page.waitForRequest((request) => {
      if (!request.url().endsWith("/graphql")) return false;
      const operation = request.postDataJSON();
      return operation?.operationName === "StockItems" && operation.variables.limit === 200;
    });
    const initialStock = ["rice", "oil", ...extraIngredients.slice(0, 198).map(({ id }) => id)]
      .map((ingredientId) => ({
        __typename: "StockItem", id: `stock-${ingredientId}`, warehouseId: "warehouse-1",
        ingredientId, onHand: 10, reserved: 0, batches: [], updatedAt: null,
      }));
    await openInventoryAudit(page, { showAudit: false, extraIngredients, initialStock });
    const { ingredientIds } = (await lookup).postDataJSON().variables;
    expect(ingredientIds).toHaveLength(200);
    expect(ingredientIds).not.toContain("extra-198");

    const overview = page.getByRole("region", { name: "Chỉ số vận hành kho" });
    const description = "Số tồn và cảnh báo tính trên 200 nguyên liệu đầu tiên theo tên.";
    const scope = overview.getByText(description);
    await expect(overview).toHaveAccessibleDescription(description);
    await expect(scope).toBeVisible();
    await expect(overview.getByRole("article").filter({ hasText: "Nguyên liệu đã tải" }))
      .toContainText("200");
    const stockStatus = page.getByRole("status").filter({ hasText: "Chưa có cảnh báo trong 200 mục" });
    await expect(stockStatus).toBeVisible();
    const statusFits = await stockStatus.evaluate((element) => {
      const message = element.getBoundingClientRect();
      const badge = element.closest(".status-badge").getBoundingClientRect();
      return message.right <= badge.right;
    });
    expect(statusFits).toBe(true);

    const fitsOnScreen = await scope.evaluate((element) => {
      const { left, right } = element.getBoundingClientRect();
      return left >= 0 && right <= window.innerWidth && element.scrollWidth <= element.clientWidth;
    });
    expect(fitsOnScreen).toBe(true);
    await page.getByRole("button", { name: "Xóa Gạo tám", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Đưa nguyên liệu vào thùng rác" });
    await dialog.getByRole("button", { name: "Đưa vào thùng rác" }).click();

    await expect(scope).toHaveCount(0);
    await expect(overview.getByText("Tổng nguyên liệu")).toBeVisible();
    await expect(page.getByRole("button", { name: "1 nguyên liệu cần bổ sung" })).toBeVisible();
  });

  test("waits for stock and retries a failure for the selected warehouse", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await openInventoryAudit(page, {
      showAudit: false,
      extraWarehouses: [
        { id: "warehouse-2", name: "Kho lạnh", code: "COLD" },
        { id: "warehouse-3", name: "Kho sơ chế", code: "PREP" },
      ],
    });
    const selector = page.getByRole("combobox", { name: "Kho hàng", exact: true });
    const indicators = page.getByRole("region", { name: "Chỉ số vận hành kho" });
    const outOfStock = indicators.getByRole("article").filter({ hasText: "Hết hàng" });
    const warning = page.getByRole("button", { name: "2 nguyên liệu cần bổ sung" });
    await expect(warning).toBeVisible();

    let releaseColdStock;
    const waitForColdStock = new Promise((resolve) => { releaseColdStock = resolve; });
    let releasePrepStock;
    const waitForPrepStock = new Promise((resolve) => { releasePrepStock = resolve; });
    let prepRequests = 0;
    await page.route("**/graphql", async (route) => {
      const { operationName, variables } = route.request().postDataJSON();
      if (operationName !== "StockItems" || variables.warehouseId === "warehouse-1") return route.fallback();
      if (variables.warehouseId === "warehouse-3") {
        if (variables.limit !== 200) return route.fallback();
        prepRequests += 1;
        if (prepRequests === 1) {
          return route.fulfill({ json: { errors: [{ message: "Stock request failed" }] } });
        }
        await waitForPrepStock;
        return route.fulfill({ json: { data: { stockItems: [] } } });
      }
      await waitForColdStock;
      return route.fulfill({ json: { data: { stockItems: ["rice", "oil"].map((ingredientId) => ({
        __typename: "StockItem", id: `cold-${ingredientId}`, warehouseId: "warehouse-2",
        ingredientId, onHand: 10, reserved: 0, batches: [], updatedAt: null,
      })) } } });
    });

    try {
      await selector.selectOption("warehouse-2");
      await expect(page.getByRole("status").filter({ hasText: "Đang tải dữ liệu tồn kho" })).toBeVisible();
      await expect(outOfStock.getByText("—", { exact: true })).toBeVisible();
      await expect(warning).toHaveCount(0);
    } finally {
      releaseColdStock();
    }
    await expect(page.getByText("Kho ổn định", { exact: true })).toBeVisible();
    await expect(outOfStock.getByText("0", { exact: true })).toBeVisible();

    await selector.selectOption("warehouse-3");
    await expect(page.getByRole("status").filter({ hasText: "Không thể tải dữ liệu tồn kho" })).toBeVisible();
    await expect(outOfStock.getByText("—", { exact: true })).toBeVisible();
    await expect(warning).toHaveCount(0);
    await expect(page.getByText("Kho ổn định", { exact: true })).toHaveCount(0);

    const retry = page.locator(".sm-toolbar-wrapper").getByRole("button", { name: "Thử lại", exact: true });
    const bounds = await retry.boundingBox();
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
    try {
      await retry.press("Enter");
      await expect(page.getByRole("status").filter({ hasText: "Đang tải dữ liệu tồn kho" })).toBeVisible();
      await expect(retry).toHaveCount(0);
      await expect.poll(() => prepRequests).toBe(2);
    } finally {
      releasePrepStock();
    }
    await expect(warning).toBeVisible();
    await expect(outOfStock.getByText("2", { exact: true })).toBeVisible();
    await expect(selector).toHaveValue("warehouse-3");
  });

  test("keeps warehouse selection visible and opens currency settings on demand", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const { warehouse, currencyUpdates } = await openInventoryAudit(page, { showAudit: false });

    const warehouseSelect = page.getByRole("combobox", { name: "Kho hàng", exact: true });
    const settings = page.locator(".sm-currency-settings");
    const summary = settings.locator("summary");
    const currency = page.getByLabel("Tiền tệ", { exact: true });
    const rate = page.getByLabel("Tỷ giá USD→VND");
    await expect(warehouseSelect).toHaveValue(warehouse.id);
    await expect(summary).toContainText("VND");
    await expect(rate).toBeHidden();
    const bounds = await summary.boundingBox();
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);

    await summary.press("Enter");
    await expect(rate).toBeVisible();
    await expect(rate).toHaveValue("26000");
    await currency.selectOption("USD");
    await expect(summary).toContainText("USD");
    await expect.poll(() => currencyUpdates).toEqual([
      { id: TEST_RESTAURANT.id, input: { defaultCurrency: "USD" } },
    ]);

    await rate.fill("27500");
    await settings.getByRole("button", { name: "Lưu", exact: true }).tap();
    await expect(page.getByText("Đã lưu tỷ giá thủ công.")).toBeVisible();
    expect(currencyUpdates[1]).toEqual({
      id: TEST_RESTAURANT.id, input: { defaultCurrency: "USD", manualUsdToVndRate: 27500 },
    });

    await summary.tap();
    await expect(rate).toBeHidden();
    await expect(summary).toContainText("USD");
    await expect(warehouseSelect).toHaveValue(warehouse.id);
  });

  test("shows labeled file actions and opens the ingredient template and picker", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await openInventoryAudit(page, { showAudit: false });

    const actions = page.getByRole("group", { name: "Thao tác dữ liệu Nguyên liệu" });
    const template = actions.getByRole("button", { name: "Mẫu nhập", exact: true });
    const importFile = actions.getByRole("button", { name: "Nhập file", exact: true });
    await expect(template.getByText("Mẫu nhập")).toBeVisible();
    await expect(importFile.getByText("Nhập file")).toBeVisible();

    const templateBounds = await template.boundingBox();
    const importBounds = await importFile.boundingBox();
    expect(Math.abs(templateBounds.y - importBounds.y)).toBeLessThan(2);
    expect(templateBounds.x + templateBounds.width).toBeLessThanOrEqual(importBounds.x);
    const actionBounds = await actions.getByRole("button").evaluateAll((buttons) =>
      buttons.map((button) => button.getBoundingClientRect().toJSON()),
    );
    expect(actionBounds).toHaveLength(5);
    for (const { left, right, height } of actionBounds) {
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(320);
      expect(height).toBeGreaterThanOrEqual(44);
    }

    const [download] = await Promise.all([page.waitForEvent("download"), template.tap()]);
    expect(download.suggestedFilename()).toMatch(/^ingredient-template-.+\.xlsx$/);

    await template.focus();
    await page.keyboard.press("Tab");
    await expect(importFile).toBeFocused();
    const [picker] = await Promise.all([page.waitForEvent("filechooser"), page.keyboard.press("Enter")]);
    expect(await picker.element().getAttribute("accept")).toBe(".xlsx,.xls,.csv");
  });

  test("retries only the unfinished line after a partial warehouse receipt", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const { received } = await openInventoryAudit(page, {
      showAudit: false,
      rejectFirstReceiptFor: "rice",
      extraIngredients: [
        { id: "salt", name: "Muối", sku: "MUOI", baseUnit: "kg", minStock: 5, conversions: [] },
        { id: "sugar", name: "Đường", sku: "DUONG", baseUnit: "kg", minStock: 5, conversions: [] },
        { id: "pepper", name: "Tiêu", sku: "TIEU", baseUnit: "kg", minStock: 5, conversions: [] },
      ],
      extraWarehouses: [{ id: "warehouse-2", name: "Kho phụ tầng hai", code: "T2" }],
    });

    await page.getByRole("combobox", { name: "Kho hàng" }).selectOption("warehouse-2");
    await page.getByRole("button", { name: "5 nguyên liệu cần bổ sung" }).tap();
    await page.getByRole("button", { name: "Nhập tất cả (5)" }).tap();
    const receipt = page.getByRole("dialog", { name: "Nhập kho nhanh" });
    const search = receipt.getByRole("searchbox", { name: "Tìm mặt hàng trong phiếu" });
    const clearAll = receipt.getByRole("button", { name: "Bỏ chọn tất cả", exact: true });
    await clearAll.scrollIntoViewIfNeeded();
    await expect(clearAll).toBeInViewport({ ratio: 1 });
    const touchHeight = (await clearAll.boundingBox()).height;
    expect(Math.round(touchHeight * 100) / 100).toBeGreaterThanOrEqual(44);
    await clearAll.tap();
    for (const checkbox of await receipt.getByRole("checkbox").all()) {
      await expect(checkbox).not.toBeChecked();
    }
    await receipt.getByRole("button", { name: "Chọn tất cả", exact: true }).tap();
    for (const name of ["Muối", "Đường", "Tiêu"]) {
      await receipt.getByRole("article").filter({ hasText: name }).getByRole("checkbox").uncheck();
    }
    await receipt.getByLabel("Nhà cung cấp / Nguồn chung").fill("Nguồn thử");
    for (const [name, qty] of [["Dầu ăn", "6"], ["Gạo tám", "8"]]) {
      const row = receipt.getByRole("article").filter({ hasText: name });
      await expect(row.getByRole("checkbox")).toBeChecked();
      await row.getByLabel(/Số lượng/).fill(qty);
      await row.getByLabel(/Giá lô/).fill("90000");
    }
    const riceRow = receipt.getByRole("article").filter({ hasText: "Gạo tám" });
    await riceRow.getByText("Thông tin lô và ghi chú", { exact: true }).tap();
    await riceRow.getByLabel(/Thời gian riêng/).fill("2026-12-01T16:30");
    await riceRow.getByLabel("Nguồn riêng").fill("Nguồn gạo");
    await search.fill("dau an");
    await expect(riceRow).toHaveCount(0);
    let releaseReceipt;
    const receiptResponse = new Promise((resolve) => { releaseReceipt = resolve; });
    await page.route("**/graphql", async (route) => {
      const { operationName, variables } = route.request().postDataJSON();
      if (operationName === "ReceiveStock" && variables.ingredientId === "rice") {
        await receiptResponse;
      }
      return route.fallback();
    });

    await receipt.getByRole("button", { name: "Nhập 2 mặt hàng" }).focus();
    try {
      await page.keyboard.press("Enter");
      const pending = receipt.getByRole("button", { name: "Đang nhập…" });
      await expect(pending).toBeFocused();
      await expect(pending).toBeDisabled();
      await page.keyboard.press("Enter");
    } finally {
      releaseReceipt();
    }

    const feedback = receipt.getByRole("alert");
    const retry = receipt.getByRole("button", { name: "Nhập 1 mặt hàng" });
    await expect(feedback).toContainText("Đã nhập 1/2 mặt hàng");
    await expect(search).toHaveValue("");
    await expect(receipt.getByRole("article")).toHaveCount(4);
    await expect(riceRow.getByRole("checkbox")).toBeChecked();

    const title = receipt.getByRole("heading", { name: "Nhập kho nhanh" });
    const close = receipt.getByRole("button", { name: "Đóng", exact: true });
    await expect(close).toBeInViewport({ ratio: 1 });
    const closeBounds = await close.boundingBox();
    expect(closeBounds.width).toBe(44);
    expect(closeBounds.height).toBe(44);
    expect(await title.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getClientRects().length;
    })).toBe(1);

    const destination = receipt.getByText("Kho phụ tầng hai · T2", { exact: true });
    await expect(destination).toBeInViewport({ ratio: 1 });
    await expect(retry).toHaveAccessibleDescription(/Kho nhận Kho phụ tầng hai · T2/);
    await expect(retry).toHaveAccessibleDescription(/Đã nhập 1\/2 mặt hàng/);
    const feedbackBounds = await feedback.boundingBox();
    expect(feedbackBounds.y).toBeGreaterThanOrEqual(0);
    expect(feedbackBounds.y + feedbackBounds.height).toBeLessThanOrEqual(640);
    await expect(receipt.getByText("Dầu ăn", { exact: true })).toHaveCount(0);
    await expect(riceRow.getByLabel(/Số lượng/)).toHaveValue("8");
    await expect(riceRow.getByLabel(/Giá lô/)).toHaveValue("90000");
    await expect(receipt.getByLabel("Nhà cung cấp / Nguồn chung")).toHaveValue("Nguồn thử");
    await expect(riceRow.getByLabel(/Thời gian riêng/)).toHaveValue("2026-12-01T16:30");
    await expect(riceRow.getByLabel("Nguồn riêng")).toHaveValue("Nguồn gạo");

    await expect(retry).toBeFocused();
    await expect(retry).toBeEnabled();
    await page.keyboard.press("Enter");
    await expect(receipt).toBeHidden();
    expect(received.map(({ warehouseId }) => warehouseId)).toEqual(Array(3).fill("warehouse-2"));
    expect(received.filter(({ ingredientId }) => ingredientId === "oil")).toHaveLength(1);
    expect(received.filter(({ ingredientId }) => ingredientId === "rice")).toEqual([
      expect.objectContaining({ qty: 8, costPerBaseUnit: 11250, supplierNote: "Nguồn gạo" }),
      expect.objectContaining({ qty: 8, costPerBaseUnit: 11250, supplierNote: "Nguồn gạo" }),
    ]);
  });

  test("finds a receipt line without hiding validation or losing its draft", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const { received } = await openInventoryAudit(page, {
      showAudit: false,
      extraIngredients: [
        { id: "salt", name: "Muối", sku: "MUOI", baseUnit: "kg", minStock: 5, conversions: [] },
        { id: "sugar", name: "Đường", sku: "DUONG", baseUnit: "kg", minStock: 5, conversions: [] },
      ],
    });

    await page.getByRole("button", { name: "4 nguyên liệu cần bổ sung" }).tap();
    await page.getByRole("button", { name: "Nhập tất cả (4)" }).tap();
    const receipt = page.getByRole("dialog", { name: "Nhập kho nhanh" });
    const search = receipt.getByRole("searchbox", { name: "Tìm mặt hàng trong phiếu" });
    await search.fill("a");
    const clearResults = receipt.getByRole("button", { name: "Bỏ chọn kết quả", exact: true });
    await clearResults.scrollIntoViewIfNeeded();
    await expect(clearResults).toBeInViewport({ ratio: 1 });
    const touchHeight = (await clearResults.boundingBox()).height;
    expect(Math.round(touchHeight * 100) / 100).toBeGreaterThanOrEqual(44);
    await clearResults.tap();
    await expect(receipt.getByRole("button", { name: "Nhập 2 mặt hàng" })).toBeVisible();
    const resultCheckboxes = receipt.getByRole("checkbox");
    await expect(resultCheckboxes).toHaveCount(2);
    for (const checkbox of await resultCheckboxes.all()) {
      await expect(checkbox).not.toBeChecked();
    }
    const hiddenSelection = receipt.getByText("2 dòng đã chọn nằm ngoài kết quả.", { exact: true });
    await expect(hiddenSelection).toBeInViewport({ ratio: 1 });
    await expect(receipt.getByRole("button", { name: "Nhập 2 mặt hàng" }))
      .toHaveAccessibleDescription(/2 dòng đã chọn nằm ngoài kết quả/);
    await receipt.getByRole("button", { name: "Xem cả phiếu", exact: true }).tap();
    await expect(search).toHaveValue("");
    await expect(hiddenSelection).toHaveCount(0);
    const salt = receipt.getByRole("article").filter({ hasText: "Muối" });
    await expect(salt.getByRole("checkbox")).toBeFocused();
    await expect(salt.getByRole("checkbox")).toBeChecked();

    await search.fill("a");
    await receipt.getByRole("button", { name: "Chọn kết quả", exact: true }).tap();
    await expect(receipt.getByRole("button", { name: "Nhập 4 mặt hàng" })).toBeVisible();
    const clearSearch = receipt.getByRole("button", { name: "Xóa tìm kiếm", exact: true });
    await search.fill("khong co mat hang nay");
    await expect(receipt.getByRole("status")).toContainText("Không tìm thấy mặt hàng.");
    await expect(receipt.getByRole("button", { name: /Chọn kết quả/i })).toHaveCount(0);
    await clearSearch.scrollIntoViewIfNeeded();
    await expect(clearSearch).toBeInViewport({ ratio: 1 });
    const clearSearchBox = await clearSearch.boundingBox();
    expect(Math.round(clearSearchBox.height * 100) / 100).toBeGreaterThanOrEqual(44);
    await clearSearch.tap();
    await expect(search).toBeFocused();
    await expect(search).toHaveValue("");
    await expect(clearSearch).toHaveCount(0);
    await expect(receipt.getByRole("article")).toHaveCount(4);
    await search.fill("dau an");
    await expect(receipt.getByRole("article")).toHaveCount(1);
    await expect(receipt.getByRole("status")).toContainText("Đang hiện 1/4 mặt hàng");
    const oil = receipt.getByRole("article").filter({ hasText: "Dầu ăn" });
    await oil.getByLabel(/Số lượng/).fill("6");
    const price = oil.getByLabel(/Giá lô/);
    await price.fill("90000");
    await price.press("Enter");
    expect(received).toHaveLength(0);
    await expect(search).toHaveValue("dau an");

    await search.focus();
    await search.press("Tab");
    await expect(clearSearch).toBeFocused();
    await clearSearch.press("Enter");
    await expect(search).toBeFocused();
    await expect(search).toHaveValue("");
    await expect(oil.getByLabel(/Số lượng/)).toHaveValue("6");
    await expect(price).toHaveValue("90000");
    expect(received).toHaveLength(0);
    await search.fill("dau an");

    await receipt.getByRole("button", { name: "Nhập 4 mặt hàng" }).tap();
    await expect(search).toHaveValue("");
    const rice = receipt.getByRole("article").filter({ hasText: "Gạo tám" });
    await expect(rice.getByLabel(/Số lượng/)).toBeFocused();
    expect(received).toHaveLength(0);

    await receipt.getByRole("button", { name: "Bỏ chọn tất cả", exact: true }).tap();
    const chooseItems = receipt.getByRole("button", { name: "Chọn mặt hàng", exact: true });
    await expect(chooseItems).toBeInViewport({ ratio: 1 });
    expect(await chooseItems.evaluate((button) => button.scrollWidth <= button.clientWidth)).toBe(true);
    await search.fill("dau an");
    await chooseItems.focus();
    await page.keyboard.press("Enter");
    await expect(oil.getByRole("checkbox")).toBeFocused();
    await expect(oil.getByRole("checkbox")).not.toBeChecked();
    await expect(search).toHaveValue("dau an");

    await search.fill("khong co mat hang nay");
    await chooseItems.tap();
    await expect(search).toHaveValue("");
    await expect(rice.getByRole("checkbox")).toBeFocused();
    await expect(receipt.getByRole("alert")).toHaveCount(0);
    expect(received).toHaveLength(0);

    await search.fill("dau an");
    await oil.getByRole("checkbox").check();
    await expect(oil.getByLabel(/Số lượng/)).toHaveValue("6");
    await expect(price).toHaveValue("90000");
    await receipt.getByRole("button", { name: "Nhập 1 mặt hàng" }).tap();
    await expect(receipt).toBeHidden();
    expect(received).toEqual([expect.objectContaining({
      ingredientId: "oil", qty: 6, costPerBaseUnit: 15000,
    })]);
  });

  test("reuses the receipt key when a saved stock receipt loses its response", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const { received, appliedReceipts } = await openInventoryAudit(page, {
      showAudit: false,
      loseFirstReceiptResponseFor: "oil",
    });

    await page.getByRole("button", { name: "2 nguyên liệu cần bổ sung" }).tap();
    await page.getByRole("button", { name: "Nhập kho Dầu ăn" }).tap();
    const receipt = page.getByRole("dialog", { name: "Nhập kho nhanh" });
    await receipt.getByLabel(/Số lượng/).fill("6");
    await receipt.getByLabel(/Giá lô/).fill("90000");
    const save = receipt.getByRole("button", { name: "Nhập kho ngay" });
    await save.tap();

    await expect(receipt.getByRole("alert")).toContainText("Chưa xác nhận thêm mặt hàng nào");
    await expect(receipt.getByLabel(/Số lượng/)).toHaveValue("6");
    expect(appliedReceipts).toHaveLength(1);
    expect(received[0].receiptKey).toMatch(/^[a-f0-9]{32}$/);
    await save.tap();

    await expect(receipt).toBeHidden();
    expect(received).toHaveLength(2);
    expect(received[1]).toEqual(received[0]);
    expect(appliedReceipts).toHaveLength(1);
    await expect(page.getByRole("button", { name: "1 nguyên liệu cần bổ sung" })).toBeVisible();
  });

  test("opens one out-of-stock ingredient and refreshes its warning after receiving stock", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const { warehouse, received } = await openInventoryAudit(page, {
      showAudit: false,
      initialStock: [{
        __typename: "StockItem", id: "stock-rice", warehouseId: "warehouse-1",
        ingredientId: "rice", onHand: 2, reserved: 0, batches: [], updatedAt: null,
      }],
    });

    const trigger = page.getByRole("button", { name: "2 nguyên liệu cần bổ sung" });
    await expect(trigger).toBeVisible();
    const subtitle = await page.getByText("Theo dõi tồn, nhập xuất", { exact: false }).boundingBox();
    const header = await page.locator(".sm-header-card").boundingBox();
    expect(subtitle.x + subtitle.width).toBeLessThanOrEqual(header.x + header.width);

    const indicators = page.getByRole("region", { name: "Chỉ số vận hành kho" });
    const cards = indicators.getByRole("article");
    await expect(cards).toHaveCount(4);
    for (const [label, count] of [
      ["Tổng nguyên liệu", "2"],
      ["Sắp hết", "1"],
      ["Hết hàng", "1"],
      ["Kho đang có", "1"],
    ]) {
      const card = cards.filter({ has: page.getByText(label, { exact: true }) });
      await expect(card.getByText(count, { exact: true })).toBeVisible();
      const cardBounds = await card.boundingBox();
      const labelBounds = await card.getByText(label, { exact: true }).boundingBox();
      expect(cardBounds.height).toBeLessThanOrEqual(136);
      expect(cardBounds.x + cardBounds.width).toBeLessThanOrEqual(320);
      expect(labelBounds.width).toBeGreaterThan(cardBounds.width * 0.75);
    }

    const search = page.getByPlaceholder("Tìm tên, mã nguyên liệu...");
    await search.fill("GAO");
    await expect(page.locator(".il-card").filter({ hasText: "Gạo tám" })).toBeVisible();
    await expect(page.locator(".il-card").filter({ hasText: "Dầu ăn" })).toHaveCount(0);
    await expect(cards.filter({ hasText: "Tổng nguyên liệu" }).getByText("2", { exact: true })).toBeVisible();
    await expect(trigger).toBeVisible();

    await trigger.tap();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const list = page.getByRole("list", { name: "Nguyên liệu cần bổ sung" });
    await expect(list.getByRole("listitem").first()).toContainText("Hết hàng");
    const receiveOil = list.getByRole("button", { name: "Nhập kho Dầu ăn" });
    const bounds = await receiveOil.boundingBox();
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
    await receiveOil.tap();

    const receipt = page.getByRole("dialog", { name: "Nhập kho nhanh" });
    await expect(receipt.getByText("Dầu ăn", { exact: true })).toBeVisible();
    await expect(receipt.getByText("Gạo tám", { exact: true })).toHaveCount(0);
    await receipt.getByLabel(/Số lượng/).fill("6");
    await receipt.getByLabel(/Giá lô/).fill("90000");
    const lotDetails = receipt.getByText("Thông tin lô và ghi chú", { exact: true });
    await lotDetails.tap();
    const expiry = receipt.getByLabel(/Hạn dùng/);
    await expiry.fill("2000-01-01");
    await lotDetails.tap();
    const saveReceipt = receipt.getByRole("button", { name: "Nhập kho ngay" });
    await saveReceipt.tap();
    await expect(expiry).toBeFocused();
    await expect(expiry).toHaveAccessibleDescription("Hạn dùng không được ở trong quá khứ.");
    await expect(expiry).toHaveAttribute("aria-invalid", "true");
    expect(received).toHaveLength(0);
    await expiry.fill("");
    await saveReceipt.tap();
    await expect(receipt).toBeHidden();
    expect(received).toEqual([expect.objectContaining({
      restaurantId: TEST_RESTAURANT.id, warehouseId: warehouse.id,
      ingredientId: "oil", qty: 6, costPerBaseUnit: 15000,
    })]);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "1 nguyên liệu cần bổ sung" }).tap();
    await expect(list.getByRole("listitem")).toHaveCount(1);
    await expect(list.getByText("Gạo tám")).toBeVisible();
    await expect(cards.filter({ hasText: "Hết hàng" }).getByText("0", { exact: true })).toBeVisible();
    await expect(cards.filter({ hasText: "Sắp hết" }).getByText("1", { exact: true })).toBeVisible();
    expect(await cards.evaluateAll((items) => new Set(items.map((item) => item.offsetTop)).size)).toBe(2);

    await page.setViewportSize({ width: 1440, height: 900 });
    expect(await cards.evaluateAll((items) => new Set(items.map((item) => item.offsetTop)).size)).toBe(1);
  });
});
