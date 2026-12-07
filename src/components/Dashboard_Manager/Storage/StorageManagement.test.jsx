import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StorageManagement from "./StorageManagement";
import { AuthContext } from "../../../context/AuthContext";

const apolloMocks = vi.hoisted(() => ({
  warehouses: [{ id: "wh-1", name: "Kho chính", code: "MAIN", isActive: true }],
  createWarehouse: vi.fn(),
  receiveStock: vi.fn(),
  extraIngredients: [],
}));

vi.mock("@apollo/client", async () => {
  const actual = await vi.importActual("@apollo/client");
  const operationName = (document) => document?.definitions?.find(
    (definition) => definition.kind === "OperationDefinition",
  )?.name?.value;

  return {
    ...actual,
    useMutation: vi.fn((mutation) => {
      if (operationName(mutation) === "CreateWarehouse") {
        return [apolloMocks.createWarehouse, { loading: false }];
      }
      if (operationName(mutation) === "ReceiveStock") {
        return [apolloMocks.receiveStock, { loading: false }];
      }
      return [vi.fn(async () => ({ data: {} })), { loading: false }];
    }),
    useQuery: vi.fn((query, options) => {
      const opName = operationName(query);
      const refetch = vi.fn(async () => ({
        data: opName === "Warehouses"
          ? { warehouses: apolloMocks.warehouses }
          : {},
      }));
      if (opName === "ScopedRestaurants") {
        return {
          data: {
            scopedRestaurants: {
              edges: [{ node: { id: "res-1", name: "Cơm nhà Cohan" } }],
            },
          },
          loading: false,
          error: null,
          refetch,
        };
      }
      if (opName === "Ingredients") {
        return {
          data: {
            ingredients: [
              { id: "ing-1", name: "Gạo ST25", baseUnit: "kg", minStock: 5 },
              ...apolloMocks.extraIngredients,
            ].slice(0, options.variables.limit),
          },
          loading: false,
          error: null,
          refetch,
        };
      }
      if (opName === "Warehouses") {
        return {
          data: { warehouses: apolloMocks.warehouses },
          loading: false,
          error: null,
          refetch,
        };
      }
      if (opName === "StockItems") {
        return {
          data: { stockItems: [{ id: "stock-1", ingredientId: "ing-1", onHand: 2, reserved: 0 }] },
          loading: false,
          error: null,
          refetch,
        };
      }
      if (opName === "StockMovements") {
        return { data: { stockMovements: [] }, loading: false, error: null, refetch };
      }
      return { data: {}, loading: false, error: null, refetch };
    }),
  };
});

vi.mock("@/hooks/useRestaurantCurrency", () => ({
  useRestaurantCurrency: () => ({
    loading: false,
    activeCurrency: "VND",
    setActiveCurrency: vi.fn(),
    usdToVndRate: 26000,
    manualUsdToVndRate: 26000,
    persistSettings: vi.fn(async () => ({})),
  }),
}));

vi.mock("@/hooks/useNotification", () => ({
  useNotification: () => ({ showNotification: vi.fn() }),
}));

vi.mock("@/hooks/useRecipes", () => ({
  useRecipes: () => ({
    recipes: [],
    loading: false,
    error: null,
    pageInfo: { hasNextPage: false },
    total: 0,
    loadMore: vi.fn(),
    refresh: vi.fn(),
    addRecipe: vi.fn(),
    updateRecipe: vi.fn(),
    deleteRecipe: vi.fn(),
  }),
}));

vi.mock("./components/ingredients/IngredientList", () => ({
  default: () => (
    <section aria-label="Danh sách nguyên liệu mock">
      <h2>Danh sách nguyên liệu</h2>
      <p>Không có nguyên liệu phù hợp với bộ lọc hiện tại.</p>
    </section>
  ),
}));

vi.mock("./components/supplies/SupplyList", () => ({
  default: () => <section>Vật tư đang hiển thị</section>,
}));

vi.mock("./components/recipes/RecipeList", () => ({
  default: () => <section>Công thức đang hiển thị</section>,
}));

vi.mock("./components/inventory/InventoryAuditTab", () => ({
  default: () => <section>Kiểm kê đang hiển thị</section>,
}));

vi.mock("./components/ingredients/QuickStockModal", () => ({
  default: ({ isOpen, entries, onSubmit }) => isOpen ? (
    <section role="dialog" aria-label="Phiếu nhập kho">
      {entries.map((entry) => <p key={entry.id}>{entry.name}</p>)}
      <button type="button" onClick={() => onSubmit(entries.map((entry) => ({
        ...entry, qty: 3, unitPrice: 90000,
      })))}>Lưu nhập kho</button>
    </section>
  ) : null,
}));

const writableUser = {
  id: "manager-1",
  permissions: ["inventory.write", "stock.write"],
};

const renderPage = (user = writableUser) =>
  render(
    <AuthContext.Provider
      value={{
        user,
        restaurants: [{ id: "res-1", name: "Cơm nhà Cohan" }],
        restaurantsLoading: false,
      }}
    >
      <StorageManagement />
    </AuthContext.Provider>,
  );

const lowStockKpi = () => screen.getByText("Sắp hết").closest(".sm-kpi-card");
const warehouseKpi = () => screen.getByText("Kho đang có").closest(".sm-kpi-card");

beforeEach(() => {
  apolloMocks.warehouses = [
    { id: "wh-1", name: "Kho chính", code: "MAIN", isActive: true },
  ];
  apolloMocks.extraIngredients = [];
  apolloMocks.receiveStock.mockReset().mockResolvedValue({ data: { receiveStock: { id: "stock-1" } } });
  apolloMocks.createWarehouse.mockReset();
  apolloMocks.createWarehouse.mockImplementation(async ({ variables }) => {
    const createdWarehouse = {
      id: "wh-created",
      ...variables.input,
    };
    apolloMocks.warehouses = [createdWarehouse];
    return { data: { createWarehouse: createdWarehouse } };
  });
});

describe("StorageManagement operations UI", () => {
  it("renders multi-warehouse selector, count and storage operations", async () => {
    renderPage();

    expect(await screen.findByRole("heading", { name: "Quản lý kho" })).toBeInTheDocument();
    expect(
      screen.getByText("Theo dõi tồn, nhập xuất, kiểm kê và chuyển hàng giữa các kho trong cùng nhà hàng."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Nhà hàng")).toBeInTheDocument();
    expect(screen.getByLabelText("Kho hàng")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quản lý 1 kho hiện tại" })).toBeInTheDocument();
    expect(screen.getByText("Tổng nguyên liệu")).toBeInTheDocument();
    expect(screen.getByText("Sắp hết")).toBeInTheDocument();
    expect(within(lowStockKpi()).getByText("1")).toBeInTheDocument();
    expect(within(warehouseKpi()).getByText("1")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Nguyên liệu/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Vật tư & Khác/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Công thức/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Kiểm kê/i })).toBeInTheDocument();
    expect(screen.getByText("Không có nguyên liệu phù hợp với bộ lọc hiện tại.")).toBeInTheDocument();
  });

  it.each([
    { total: 200, label: "Tổng nguyên liệu", description: "" },
    {
      total: 201,
      label: "Nguyên liệu đã tải",
      description: "Số tồn và cảnh báo tính trên 200 nguyên liệu đầu tiên theo tên.",
    },
  ])("describes the overview for $total ingredients", ({ total, label, description }) => {
    apolloMocks.extraIngredients = Array.from({ length: total - 1 }, (_, index) => ({
      id: `extra-${index}`, name: `Nguyên liệu ${index}`, baseUnit: "kg", minStock: 5,
    }));
    renderPage();

    const overview = screen.getByRole("region", { name: "Chỉ số vận hành kho" });
    const ingredientCard = within(overview).getByText(label).closest(".sm-kpi-card");
    const outOfStockCard = within(overview).getByText("Hết hàng").closest(".sm-kpi-card");
    expect(overview).toHaveAccessibleDescription(description);
    expect(within(ingredientCard).getByText("200")).toBeInTheDocument();
    expect(within(outOfStockCard).getByText("199")).toBeInTheDocument();
  });

  it("keeps stock KPI values when switching to the recipes tab", async () => {
    renderPage();

    fireEvent.click(await screen.findByRole("tab", { name: /Công thức/i }));

    expect(screen.getByText("Công thức đang hiển thị")).toBeInTheDocument();
    expect(within(lowStockKpi()).getByText("1")).toBeInTheDocument();
  });

  it("switches tab content when the inventory tab is clicked", async () => {
    renderPage();

    fireEvent.click(await screen.findByRole("tab", { name: /Kiểm kê/i }));

    expect(screen.getByText("Kiểm kê đang hiển thị")).toBeInTheDocument();
  });

  it("prioritizes an out-of-stock ingredient and submits only the selected ingredient", async () => {
    apolloMocks.extraIngredients = [{ id: "ing-2", name: "Dầu ăn", baseUnit: "l", minStock: 5 }];
    renderPage();

    const trigger = await screen.findByRole("button", { name: "2 nguyên liệu cần bổ sung" });
    fireEvent.click(trigger);
    const list = screen.getByRole("list", { name: "Nguyên liệu cần bổ sung" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Dầu ăn");
    expect(rows[0]).toHaveTextContent("Hết hàng");
    expect(rows[1]).toHaveTextContent("Gạo ST25");
    const receiveOil = within(rows[0]).getByRole("button", { name: "Nhập kho Dầu ăn" });

    receiveOil.focus();
    fireEvent.keyDown(receiveOil, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Nhập kho Dầu ăn" }));
    const receipt = screen.getByRole("dialog", { name: "Phiếu nhập kho" });
    expect(receipt).toHaveTextContent("Dầu ăn");
    expect(receipt).not.toHaveTextContent("Gạo ST25");
    fireEvent.click(within(receipt).getByRole("button", { name: "Lưu nhập kho" }));

    await waitFor(() => expect(apolloMocks.receiveStock).toHaveBeenCalledTimes(1));
    expect(apolloMocks.receiveStock).toHaveBeenCalledWith({
      variables: expect.objectContaining({
        restaurantId: "res-1", warehouseId: "wh-1",
        ingredientId: "ing-2", qty: 3, costPerBaseUnit: 30000,
      }),
    });

    await waitFor(() => expect(receipt).not.toBeInTheDocument());
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Nhập tất cả (2)" }));
    const batch = screen.getByRole("dialog", { name: "Phiếu nhập kho" });
    expect(batch).toHaveTextContent("Dầu ăn");
    expect(batch).toHaveTextContent("Gạo ST25");
  });

  it("shows shortage quantities to viewers without providing stock write actions", async () => {
    renderPage({ id: "viewer-1", permissions: ["inventory.read"] });
    fireEvent.click(await screen.findByRole("button", { name: "1 nguyên liệu cần bổ sung" }));

    const list = screen.getByRole("list", { name: "Nguyên liệu cần bổ sung" });
    expect(list).toHaveTextContent("Còn 2 kg");
    expect(within(list).queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Nhập tất cả/ })).not.toBeInTheDocument();
  });

  it("offers Kho chính setup when a legacy restaurant has no warehouse", async () => {
    apolloMocks.warehouses = [];
    renderPage();

    expect(await screen.findByRole("heading", { name: "Nhà hàng chưa có kho" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /Nguyên liệu/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tạo Kho chính" }));

    await waitFor(() => {
      expect(apolloMocks.createWarehouse).toHaveBeenCalledWith({
        variables: {
          input: {
            restaurantId: "res-1",
            name: "Kho chính",
            code: "MAIN",
            isActive: true,
          },
        },
      });
    });
  });

  it("does not show warehouse creation action to a read-only user", async () => {
    apolloMocks.warehouses = [];
    renderPage({ id: "viewer-1", permissions: ["inventory.read"] });

    expect(await screen.findByRole("heading", { name: "Nhà hàng chưa có kho" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tạo Kho chính" })).not.toBeInTheDocument();
    expect(screen.getByText(/cần quyền quản lý kho/i)).toBeInTheDocument();
  });
});
