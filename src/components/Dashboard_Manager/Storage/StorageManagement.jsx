// src/components/Dashboard_Manager/Storage/StorageManagement.jsx
import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
  useContext,
} from "react";
import { useQuery, useMutation } from "@apollo/client";
import useManagerRestaurantSelection from "../../../hooks/useManagerRestaurantSelection";
import { AuthContext } from "@/context/AuthContext";

// Components
import Header from "./layout/Header/Header";
import Tabs from "./layout/Tabs/Tabs";
import IngredientList from "./components/ingredients/IngredientList";
import SupplyList from "./components/supplies/SupplyList";
import RecipeList from "./components/recipes/RecipeList";
import WarehouseStatus from "./components/WarehouseStatus/WarehouseStatus";
import QuickStockModal from "./components/ingredients/QuickStockModal";
import InventoryAuditTab from "./components/inventory/InventoryAuditTab";

// Hooks & Icons
import { useRecipes } from "@/hooks/useRecipes";
import { useNotification } from "@/hooks/useNotification";
import { getGraphQLErrorCode } from "@/utils/graphqlErrorUtils";
import { getInventoryActionErrorMessage } from "@/utils/inventorySupplySupplierPrintErrorMessages";
import { useRestaurantCurrency } from "@/hooks/useRestaurantCurrency";
import { hasAnyPermission } from "@/utils/frontendPermissionAccess";
import { calculateStockReceipt } from "@/utils/unitConversion";
import {
  Carrot,
  Package,
  BookOpen,
  ClipboardList,
  AlertCircle,
  Boxes,
  Warehouse as WarehouseIcon,
} from "lucide-react";

// Styles
import "./StorageManagement.scss";

// GraphQL
import {
  INGREDIENTS_QUERY,
  WAREHOUSES_QUERY,
  CREATE_WAREHOUSE,
  STOCK_ITEMS_QUERY,
  STOCK_MOVEMENTS_QUERY,
  RECEIVE_STOCK,
} from "./graphql/inventory.gql";

const OVERVIEW_INGREDIENT_LIMIT = 200;

const StorageManagement = () => {
  const { user } = useContext(AuthContext);
  const { showNotification } = useNotification();
  const [activeTab, setActiveTab] = useState("ingredients");
  const [selectedWarehouseId, setSelectedWarehouseId] = useState(undefined);
  const [ingredientActions, setIngredientActions] = useState(null);
  const [supplyActions, setSupplyActions] = useState(null);
  const [recipeActions, setRecipeActions] = useState(null);

  const canWriteInventory = hasAnyPermission(user, [
    "inventory.write",
    "stock.write",
  ]);

  const {
    restaurantOptions,
    selectedRestaurantId,
    setSelectedRestaurantId,
    restaurantsLoading,
    hasRestaurants,
  } = useManagerRestaurantSelection();

  const currentRestaurant = selectedRestaurantId;
  const restaurantReady = Boolean(selectedRestaurantId);
  const {
    loading: currencyLoading,
    activeCurrency,
    setActiveCurrency,
    usdToVndRate,
    manualUsdToVndRate,
    persistSettings: persistCurrencySettings,
  } = useRestaurantCurrency(currentRestaurant);

  const {
    data: ingData,
    loading: ingLoading,
    error: ingError,
    refetch: refetchIngredients,
  } = useQuery(INGREDIENTS_QUERY, {
    variables: {
      restaurantId: currentRestaurant,
      search: null,
      limit: OVERVIEW_INGREDIENT_LIMIT + 1,
    },
    skip: !restaurantReady,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });

  const ingredients = useMemo(
    () => ingData?.ingredients?.slice(0, OVERVIEW_INGREDIENT_LIMIT) || [],
    [ingData],
  );
  const ingredientScopeLimited = (ingData?.ingredients?.length ?? 0) > OVERVIEW_INGREDIENT_LIMIT;
  const ingredientCountUnavailable = !restaurantReady || ingLoading || Boolean(ingError);
  const ingredientIds = useMemo(() => ingredients.map(({ id }) => id), [ingredients]);
  const ingredientById = useMemo(
    () => new Map(ingredients.map((ingredient) => [String(ingredient.id), ingredient])),
    [ingredients],
  );

  const {
    data: whData,
    loading: whLoading,
    error: whError,
    refetch: refetchWarehouses,
  } = useQuery(WAREHOUSES_QUERY, {
    variables: { restaurantId: currentRestaurant },
    skip: !restaurantReady,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });

  const warehouses = useMemo(() => whData?.warehouses || [], [whData]);
  const warehouseFilterId = warehouses.some((warehouse) => warehouse.id === selectedWarehouseId)
    ? selectedWarehouseId
    : warehouses[0]?.id ?? null;

  useEffect(() => {
    const activeId = warehouseFilterId ?? undefined;
    if (selectedWarehouseId !== activeId) setSelectedWarehouseId(activeId);
  }, [selectedWarehouseId, warehouseFilterId]);

  const needsWarehouseSetup = Boolean(
    restaurantReady && !whLoading && !whError && whData && warehouses.length === 0,
  );

  const warehouseReady = restaurantReady && Boolean(warehouseFilterId);
  const shouldFetchStockForKpi = warehouseReady && ingredientIds.length > 0;
  const shouldFetchAuditData = warehouseReady && activeTab === "inventory";
  // ponytail: recipes are heavy; fetch them only when the recipe tab is visible.
  const recipeRestaurantId = activeTab === "recipes" ? currentRestaurant : null;

  const {
    data: stockData,
    loading: stockLoading,
    error: stockError,
    refetch: refetchStock,
  } = useQuery(STOCK_ITEMS_QUERY, {
    variables: {
      restaurantId: currentRestaurant,
      warehouseId: warehouseFilterId,
      ingredientIds,
      limit: OVERVIEW_INGREDIENT_LIMIT,
    },
    skip: !shouldFetchStockForKpi,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });

  const stockItems = useMemo(() => stockData?.stockItems || [], [stockData]);
  const stockSummaryLoading = whLoading || ingLoading || stockLoading;
  const stockSummaryError = whError || ingError || stockError;
  let stockSummaryMessage = "";
  if (stockSummaryLoading) {
    stockSummaryMessage = "Đang tải dữ liệu tồn kho";
  } else if (stockSummaryError) {
    stockSummaryMessage = "Không thể tải dữ liệu tồn kho";
  } else if (!warehouseFilterId) {
    stockSummaryMessage = "Chưa có kho để xem tồn";
  }

  const retryStockSummary = () => {
    const retries = [];
    if (whError) retries.push(refetchWarehouses());
    if (ingError) retries.push(refetchIngredients());
    if (stockError && shouldFetchStockForKpi) retries.push(refetchStock());
    return Promise.allSettled(retries);
  };

  const {
    data: auditStockData,
    loading: auditStockLoading,
    error: auditStockError,
    refetch: refetchAuditStock,
  } = useQuery(STOCK_ITEMS_QUERY, {
    variables: { restaurantId: currentRestaurant, warehouseId: warehouseFilterId, limit: 200 },
    skip: !shouldFetchAuditData,
    fetchPolicy: "cache-and-network",
  });

  const {
    data: movementData,
    loading: movementLoading,
    error: movementError,
    refetch: refetchMovements,
  } = useQuery(STOCK_MOVEMENTS_QUERY, {
    variables: {
      restaurantId: currentRestaurant,
      warehouseId: warehouseFilterId,
      limit: 100,
      sort: -1,
    },
    skip: !shouldFetchAuditData,
    fetchPolicy: "cache-and-network",
  });

  const movements = useMemo(() => movementData?.stockMovements || [], [movementData]);

  const [recipeTimeSlot, setRecipeTimeSlot] = useState(null);
  const [recipeSearch, setRecipeSearch] = useState(null);
  const [recipeCategoryId, setRecipeCategoryId] = useState(null);

  const {
    recipes,
    loading: recipesLoading,
    error: recipesError,
    pageInfo: recipesPageInfo,
    total: recipesTotal,
    loadMore: loadMoreRecipes,
    refresh: refreshRecipes,
    addRecipe: addRecipeHandler,
    updateRecipe: updateRecipeHandler,
    deleteRecipe: deleteRecipeHandler,
  } = useRecipes(recipeRestaurantId, recipeTimeSlot, {
    search: recipeSearch,
    categoryId: recipeCategoryId,
  });

  const recipeCategoryOptions = useMemo(() => {
    const map = new Map();

    (recipes || []).forEach((row) => {
      const id = String(row?.categoryId || "").trim();
      if (!id || map.has(id)) return;
      map.set(id, {
        value: id,
        label: `Danh mục ${id.slice(-6)}`,
      });
    });

    const selectedId = String(recipeCategoryId || "").trim();
    if (selectedId && !map.has(selectedId)) {
      map.set(selectedId, {
        value: selectedId,
        label: `Danh mục ${selectedId.slice(-6)}`,
      });
    }

    return Array.from(map.values());
  }, [recipes, recipeCategoryId]);

  const reloadIngredientsAndStock = useCallback(async () => {
    const refreshes = [refetchIngredients()];
    if (shouldFetchStockForKpi) refreshes.push(refetchStock());
    if (shouldFetchAuditData) refreshes.push(refetchAuditStock());
    await Promise.all(refreshes);
  }, [refetchIngredients, refetchStock, refetchAuditStock, shouldFetchStockForKpi, shouldFetchAuditData]);

  const lowStockItems = useMemo(() => {
    if (!restaurantReady || stockSummaryMessage) return [];
    if (!ingredients.length) return [];

    const availableByIngredient = new Map();
    stockItems.forEach((item) => {
      const ingId = item.ingredientId;
      const onHand = Number(item.onHand) || 0;
      const reserved = Number(item.reserved) || 0;
      const available = onHand - reserved;
      availableByIngredient.set(
        ingId,
        (availableByIngredient.get(ingId) || 0) + available,
      );
    });

    return ingredients
      .map((ing) => {
        const current = availableByIngredient.get(ing.id) || 0;
        const min = Number(ing.minStock) || 0;
        return {
          id: ing.id,
          name: ing.name,
          currentStock: current,
          minStock: min,
          unit: ing.baseUnit,
        };
      })
      .filter((it) => it.currentStock <= it.minStock);
  }, [ingredients, restaurantReady, stockItems, stockSummaryMessage]);

  const stockAlertMessage = stockSummaryMessage || (
    ingredientScopeLimited && lowStockItems.length === 0
      ? `Chưa có cảnh báo trong ${OVERVIEW_INGREDIENT_LIMIT} mục`
      : ""
  );

  const [createWarehouseMu, { loading: creatingWarehouse }] = useMutation(CREATE_WAREHOUSE);
  const [receiveStockMu] = useMutation(RECEIVE_STOCK);
  const [poOpen, setPoOpen] = useState(false);
  const [poEntries, setPoEntries] = useState([]);
  const [receiptWarehouse, setReceiptWarehouse] = useState(null);
  const receiptDraft = useRef(null);

  const openShortageReceipt = (items) => {
    if (!canWriteInventory || !currentRestaurant || !items.length) return;
    if (!warehouseFilterId) {
      showNotification("Vui lòng chọn kho cụ thể trước khi nhập kho.", "warning");
      return;
    }

    receiptDraft.current = {
      restaurantId: currentRestaurant,
      warehouseId: warehouseFilterId,
      keys: new Map(),
    };
    setReceiptWarehouse(warehouses.find(({ id }) => id === warehouseFilterId));
    setPoEntries(items.map((item) => ({
      id: item.id,
      type: "ingredient",
      name: item.name,
      unit: item.unit,
    })));
    setPoOpen(true);
  };

  const handleCreateFirstWarehouse = useCallback(async () => {
    if (!currentRestaurant || !canWriteInventory || creatingWarehouse) return;

    try {
      const { data } = await createWarehouseMu({
        variables: {
          input: {
            restaurantId: currentRestaurant,
            name: "Kho chính",
            code: "MAIN",
            isActive: true,
          },
        },
      });
      const refreshed = await refetchWarehouses?.();
      const createdWarehouse = data?.createWarehouse;
      const firstWarehouse = createdWarehouse || refreshed?.data?.warehouses?.[0];
      if (firstWarehouse?.id) setSelectedWarehouseId(firstWarehouse.id);
      showNotification("Đã tạo Kho chính cho nhà hàng.", "success");
    } catch (error) {
      showNotification(
        getInventoryActionErrorMessage(error, "Không thể tạo kho đầu tiên."),
        "error",
      );
    }
  }, [
    canWriteInventory,
    createWarehouseMu,
    creatingWarehouse,
    currentRestaurant,
    refetchWarehouses,
    showNotification,
  ]);

  const storageKpis = useMemo(() => {
    const outStockCount = lowStockItems.filter((item) => item.currentStock <= 0).length;
    const lowStockCount = lowStockItems.length - outStockCount;
    return [
      {
        id: "total-ingredients",
        label: ingredientScopeLimited ? "Nguyên liệu đã tải" : "Tổng nguyên liệu",
        value: ingredientCountUnavailable ? null : ingredients.length,
        helper: ingredientScopeLimited ? "trong phạm vi tổng quan" : "đang theo dõi trong nhà hàng",
        icon: <Carrot size={18} />,
        tone: "neutral",
      },
      {
        id: "low-stock",
        label: "Sắp hết",
        value: stockSummaryMessage ? null : lowStockCount,
        helper: "còn hàng, ở ngưỡng cảnh báo",
        icon: <AlertCircle size={18} />,
        tone: stockSummaryMessage ? "neutral" : lowStockCount ? "warning" : "good",
      },
      {
        id: "out-stock",
        label: "Hết hàng",
        value: stockSummaryMessage ? null : outStockCount,
        helper: "cần kiểm kho hoặc nhập bổ sung",
        icon: <Boxes size={18} />,
        tone: stockSummaryMessage ? "neutral" : outStockCount ? "danger" : "good",
      },
      {
        id: "warehouses",
        label: "Kho đang có",
        value: warehouses.length,
        helper: warehouses.length ? "kho khả dụng" : "chưa khởi tạo kho",
        icon: <WarehouseIcon size={18} />,
        tone: "neutral",
      },
    ];
  }, [
    ingredientCountUnavailable, ingredientScopeLimited, ingredients.length,
    lowStockItems, stockSummaryMessage, warehouses.length,
  ]);

  const activeStorageActions = useMemo(() => {
    if (activeTab === "ingredients") return ingredientActions;
    if (activeTab === "supplies") return supplyActions;
    if (activeTab === "recipes") return recipeActions;
    return null;
  }, [activeTab, ingredientActions, recipeActions, supplyActions]);

  const tabs = [
    {
      id: "ingredients",
      label: "Nguyên liệu",
      icon: <Carrot size={18} />,
      component: (
        <IngredientList
          restaurantId={currentRestaurant}
          selectedWarehouseId={warehouseFilterId}
          activeCurrency={activeCurrency}
          usdToVndRate={usdToVndRate}
          onRegisterActions={setIngredientActions}
          data={ingredients}
          stockItems={stockItems}
          loading={ingLoading || stockLoading}
          error={ingError || stockError}
          onReload={reloadIngredientsAndStock}
        />
      ),
    },
    {
      id: "supplies",
      label: "Vật tư & Khác",
      icon: <Package size={18} />,
      component: (
        <SupplyList
          restaurantId={currentRestaurant}
          warehouseId={warehouseFilterId}
          warehouses={warehouses}
          onReload={reloadIngredientsAndStock}
          onRegisterActions={setSupplyActions}
        />
      ),
    },
    {
      id: "recipes",
      label: "Công thức",
      icon: <BookOpen size={18} />,
      component: (
        <RecipeList
          restaurantId={currentRestaurant}
          activeCurrency={activeCurrency}
          usdToVndRate={usdToVndRate}
          recipes={recipes}
          loading={recipesLoading}
          error={recipesError}
          pageInfo={recipesPageInfo}
          total={recipesTotal}
          onTimeSlotChange={setRecipeTimeSlot}
          onSearchChange={setRecipeSearch}
          onCategoryChange={setRecipeCategoryId}
          categoryOptions={recipeCategoryOptions}
          loadMore={loadMoreRecipes}
          onAddRecipe={addRecipeHandler}
          onUpdateRecipe={updateRecipeHandler}
          onDeleteRecipe={deleteRecipeHandler}
          onRegisterActions={setRecipeActions}
          ingredients={ingredients}
        />
      ),
    },
    {
      id: "inventory",
      label: "Kiểm kê",
      icon: <ClipboardList size={18} />,
      component: (
        <InventoryAuditTab
          restaurantId={currentRestaurant}
          warehouseId={warehouseFilterId}
          ingredients={ingredients}
          stockItems={auditStockData?.stockItems || []}
          movements={movements}
          warehouses={warehouses}
          loading={auditStockLoading || movementLoading}
          error={auditStockError || movementError}
          onReload={async () => {
            await Promise.allSettled([reloadIngredientsAndStock(), refetchMovements?.()]);
          }}
        />
      ),
    },
  ];

  if (restaurantsLoading) {
    return (
      <div className="storage-management">
        <div className="sm-loading-state">
          <div className="spinner"></div>
          <p>Đang tải dữ liệu nhà hàng...</p>
        </div>
      </div>
    );
  }

  if (!hasRestaurants) {
    return (
      <div className="storage-management">
        <div className="sm-error-state">
          <WarehouseIcon size={40} />
          <h3>Chưa có nhà hàng để quản lý kho</h3>
          <p>Vui lòng kiểm tra danh sách nhà hàng được gán cho tài khoản.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="storage-management">
      <div className="sm-container">
        <section className="sm-header-section">
          <Header
            restaurantList={restaurantOptions}
            currentRestaurantId={selectedRestaurantId}
            onRestaurantChange={(id) => {
              setSelectedRestaurantId(id);
              setSelectedWarehouseId(undefined);
              setRecipeTimeSlot(null);
              setRecipeSearch(null);
              setRecipeCategoryId(null);
            }}
            warehouses={warehouses}
            selectedWarehouseId={warehouseFilterId}
            onWarehouseChange={setSelectedWarehouseId}
            restaurantsLoading={restaurantsLoading}
            warehousesLoading={whLoading}
            activeCurrency={activeCurrency}
            onCurrencyChange={async (currency) => {
              setActiveCurrency(currency);
              await persistCurrencySettings({ defaultCurrency: currency });
            }}
            manualRate={manualUsdToVndRate}
            onManualRateSave={async (rate) => {
              if (!(Number(rate) > 0)) {
                showNotification("Tỷ giá phải lớn hơn 0.", "warning");
                return;
              }
              await persistCurrencySettings({
                defaultCurrency: activeCurrency,
                manualUsdToVndRate: Number(rate),
              });
              showNotification("Đã lưu tỷ giá thủ công.", "success");
            }}
            currencyLoading={currencyLoading}
            activeTab={activeTab}
            storageActions={activeStorageActions}
          />
        </section>

        <section
          className="sm-kpi-section"
          aria-label="Chỉ số vận hành kho"
          aria-describedby={ingredientScopeLimited ? "storage-ingredient-scope" : undefined}
        >
          {storageKpis.map((item) => (
            <article className={`sm-kpi-card sm-kpi-card--${item.tone}`} key={item.id}>
              <div className="sm-kpi-card__icon" aria-hidden="true">{item.icon}</div>
              <div className="sm-kpi-card__details">
                <p className="sm-kpi-card__label">{item.label}</p>
                <strong className="sm-kpi-card__value">
                  {item.value === null ? "—" : item.value.toLocaleString("vi-VN")}
                </strong>
                <span className="sm-kpi-card__helper">{item.helper}</span>
              </div>
            </article>
          ))}
          {ingredientScopeLimited && (
            <p id="storage-ingredient-scope" className="sm-kpi-scope">
              Số tồn và cảnh báo tính trên {OVERVIEW_INGREDIENT_LIMIT} nguyên liệu đầu tiên theo tên.
            </p>
          )}
        </section>

        <section className="sm-main-content" aria-label="Nội dung quản lý kho">
          {needsWarehouseSetup ? (
            <div className="sm-warehouse-setup" aria-labelledby="warehouse-setup-title">
              <div className="sm-warehouse-setup__icon" aria-hidden="true">
                <WarehouseIcon size={30} />
              </div>
              <p className="sm-warehouse-setup__eyebrow">Khởi tạo vận hành kho</p>
              <h2 id="warehouse-setup-title">Nhà hàng chưa có kho</h2>
              <p className="sm-warehouse-setup__description">
                Tạo kho đầu tiên để nhập nguyên liệu, vật tư, theo dõi tồn và thực hiện kiểm kê cho nhà hàng này.
              </p>
              {canWriteInventory ? (
                <button
                  type="button"
                  className="sm-btn primary sm-warehouse-setup__action"
                  onClick={handleCreateFirstWarehouse}
                  disabled={creatingWarehouse}
                >
                  <WarehouseIcon size={17} />
                  {creatingWarehouse ? "Đang tạo kho..." : "Tạo Kho chính"}
                </button>
              ) : (
                <p className="sm-warehouse-setup__permission">
                  Tài khoản cần quyền quản lý kho để thực hiện bước khởi tạo này.
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="sm-toolbar-wrapper">
                <div className="toolbar-left">
                  <Tabs
                    tabs={tabs}
                    activeTab={activeTab}
                    onTabChange={(t) => {
                      setActiveTab(t);
                      if (shouldFetchStockForKpi && ["inventory", "ingredients"].includes(t)) {
                        refetchStock();
                      }
                      if (t === "recipes") refreshRecipes?.();
                    }}
                  />
                </div>

                <div className="toolbar-right">
                  <WarehouseStatus
                    key={warehouseFilterId}
                    lowStockItems={lowStockItems}
                    statusMessage={stockAlertMessage}
                    onRetry={stockSummaryError && !stockSummaryLoading ? retryStockSummary : undefined}
                    onReceiveStock={openShortageReceipt}
                  />
                </div>
              </div>

              <div className="sm-tab-content-wrapper">
                {tabs.find((tab) => tab.id === activeTab)?.component}
              </div>
            </>
          )}

          {whError && (
            <div className="sm-error-toast">
              <AlertCircle size={16} /> Lỗi tải kho: {whError.message}
            </div>
          )}
        </section>
      </div>

      <QuickStockModal
        isOpen={poOpen}
        onClose={() => setPoOpen(false)}
        entries={poEntries}
        selectAllOnOpen
        destinationWarehouse={receiptWarehouse}
        ingredients={ingredients}
        currency={activeCurrency}
        usdToVndRate={usdToVndRate}
        onSubmit={async (rows) => {
          if (!canWriteInventory) throw new Error("Bạn không có quyền nhập kho.");
          const draft = receiptDraft.current;
          if (!draft || draft.restaurantId !== currentRestaurant || draft.warehouseId !== warehouseFilterId) {
            throw new Error("Kho đang chọn đã thay đổi. Vui lòng mở lại phiếu tại đúng kho.");
          }
          if (!rows?.length) throw new Error("Danh sách nhập kho đang trống.");

          const receipts = rows.map((row) => {
            const ingredient = ingredientById.get(String(row.id));
            if (!ingredient) throw new Error(`Không tìm thấy nguyên liệu ${row.id}.`);

            const { qtyBase, costPerBaseUnit } = calculateStockReceipt({
              qty: row.qty,
              unit: row.unit || ingredient.baseUnit,
              unitPrice: row.unitPrice,
              baseUnit: ingredient.baseUnit,
              conversions: ingredient.conversions || [],
            });

            if (!draft.keys.has(row.id)) {
              const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
              draft.keys.set(row.id, Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(""));
            }

            return {
              restaurantId: draft.restaurantId,
              warehouseId: draft.warehouseId,
              ingredientId: row.id,
              receiptKey: draft.keys.get(row.id),
              qty: qtyBase,
              costPerBaseUnit,
              reason: buildReason(row),
              lot: row.lot || null,
              expiry: row.expiry || null,
              supplierNote: row.supplier || null,
            };
          });
          const results = await Promise.allSettled(
            receipts.map((variables) => receiveStockMu({ variables })),
          );
          const completedIds = rows
            .filter((_, index) => results[index].status === "fulfilled")
            .map(({ id }) => id);
          const firstFailure = results.find(({ status }) => status === "rejected");
          const hasConflict = results.some(({ reason }) =>
            getGraphQLErrorCode(reason) === "STOCK_RECEIPT_KEY_REUSED",
          );
          const failureMessage = hasConflict
            ? "Có dòng đã được ghi với thông tin khác. Kiểm tra lịch sử nhập kho."
            : getInventoryActionErrorMessage(
              firstFailure?.reason,
              "Kiểm tra các dòng còn lại rồi thử lại trong phiếu này.",
            );

          if (completedIds.length === 0) {
            throw new Error(`Chưa xác nhận thêm mặt hàng nào. ${failureMessage}`);
          }

          // Query errors belong to the overview. They do not undo a saved movement.
          await reloadIngredientsAndStock().catch(() => {});
          if (!firstFailure) {
            setPoOpen(false);
            showNotification(`Nhập kho thành công ${rows.length} nguyên liệu.`, "success");
            return;
          }

          return {
            completedIds,
            message: `Đã nhập ${completedIds.length}/${rows.length} mặt hàng. ${failureMessage}`,
          };
        }}
      />
    </div>
  );
};

export default StorageManagement;

function buildReason(row) {
  const parts = [];
  if (row.supplier) parts.push(`Nguồn: ${row.supplier}`);
  if (row.datetime) parts.push(`Thời gian: ${row.datetime}`);
  if (row.note) parts.push(`Ghi chú: ${row.note}`);
  return parts.join(" | ") || "Nhập kho nhanh";
}
