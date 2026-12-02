// src/pages/OrderManagement/OrderManagement.jsx
import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import {
  ChefHat,
  Inbox,
  Loader2,
  Store,
  AlertTriangle,
  ArrowDown,
  Minimize2,
  Plus,
  Download,
  History,
  CalendarClock,
  Settings,
} from "lucide-react";
import { gql, useQuery, useMutation } from "@apollo/client";

import OrderCard from "./components/OrderCard";
import OrderModal from "./components/OrderModal";
import ItemModal from "./components/ItemModal";
import HistoryModal from "./components/HistoryModal";
import NewOrderModal from "./components/NewOrderModal";
import OrderSettingsModal from "./components/OrderSettingsModal";
import FutureOrdersModal from "./components/FutureOrdersModal";

import useOrderManagement from "../../../hooks/useOrderManagement";
import { useNotification } from "@/hooks/useNotification";
import useSocketOrder from "@/hooks/useSocketOrder";
import useManagerRestaurantSelection, { getRestaurantId } from "@/hooks/useManagerRestaurantSelection";

import { isForbiddenError, isUnauthenticatedError } from "@/utils/graphqlErrorUtils";
import { toUserFacingErrorMessage } from "@/utils/userFacingError";
import { minutesSince, normalizeTimeThresholds } from "./orderWaitTime";
import "./OrderManagement.scss";

/* ---------------- GQL ---------------- */
const ORDER_STATUS_FEEDBACK = {
  preparing: "Đã chuyển đơn sang chế biến",
  ready: "Đã báo món sẵn sàng",
  served: "Đã xác nhận trả món",
  cancelled: "Đã hủy đơn",
};

const orderActionError = (error, fallback) =>
  isForbiddenError(error)
    ? "Bạn không có quyền thực hiện thao tác này."
    : isUnauthenticatedError(error)
      ? "Phiên đăng nhập đã hết. Hãy đăng nhập lại."
      : toUserFacingErrorMessage(error, fallback);

const ORDERS_BY_RESTAURANT_NOW = gql`
  query OrdersByRestaurantNow($restaurantId: ID!, $limit: Int, $cursor: ID) {
    ordersByRestaurantNow(
      restaurantId: $restaurantId
      limit: $limit
      cursor: $cursor
    ) {
      edges {
        node {
          id
          orderCode
          parentOrderCode
          orderKind
          parentOrderId
          rootOrderId
          orderPaymentStatus
          tableCode
          currentStatus
          restaurantId
          priority
          note
          user {
            id
            fullName
            email
            phone
          }
          items {
            _id
            dishId
            menuId
            categoryId
            name
            unit
            basePrice
            servingKey
            servingVariant {
              key
              name
              mode
              price
              sellQty
              sellUnit
            }
            modifiers {
              groupName
              optionName
            }
            modifiersPrice
            unitPrice
            lineSubtotal
            note
            priority
            quantity
            originalQuantity
            cancelledQuantity
            returnedQuantity
            voidRequests {
              requestId
              quantity
              reason
              status
              requestedBy
              requestedAt
              reviewedBy
              reviewedAt
              reviewNote
            }
            returnRequests {
              requestId
              quantity
              reason
              refundMode
              status
              requestedBy
              requestedAt
              reviewedBy
              reviewedAt
              reviewNote
            }
            weightGrams
            status
            station
            ingredientsSnapshot {
              ingredientId
              name
              quantity
              unit
              baseUnitQuantity
              costPerBaseUnit
              totalCost
            }
          }
          totals {
            subtotal
            discount
            discountReason
            voucherCode
            promotionId
            tax
            service
            shippingFee
            grandTotal
          }
          payment {
            method
            status
            paidAmount
            changeAmount
            currency
            requestedAt
            requestedBy
            paidAt
            paidBy
          }
          shipping {
            fullName
            phone
            address
            deliveryMethod
            deliveryTime
            scheduleDate
            scheduleTime
          }
          statusTimeline {
            status
            at
            note
            byUserId
          }
          customerInfo {
            name
            phone
            email
            note
            partySize
            timeTo
          }
          clientMeta
          orderType
          createdAt
          updatedAt
        }
        cursor
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`;

const UPDATE_ORDER_STATUS = gql`
  mutation UpdateOrderStatus($input: UpdateOrderStatusInput!) {
    updateOrderStatus(input: $input) {
      id
      currentStatus
      updatedAt
    }
  }
`;
const CONFIRM_INCOMING_ORDER = gql`
  mutation ConfirmIncomingOrder($input: ConfirmIncomingOrderInput!) {
    confirmIncomingOrder(input: $input) {
      order {
        id
        currentStatus
        updatedAt
      }
    }
  }
`;
const REJECT_INCOMING_ORDER = gql`
  mutation RejectIncomingOrder($input: RejectIncomingOrderInput!) {
    rejectIncomingOrder(input: $input) {
      order {
        id
        currentStatus
        updatedAt
      }
    }
  }
`;
const CREATE_TEMP_BILL_PRINT_JOB = gql`
  mutation CreateTemporaryBillPrintJob(
    $input: CreateTemporaryBillPrintJobInput!
  ) {
    createTemporaryBillPrintJob(input: $input) {
      ok
      message
    }
  }
`;

const REQUEST_ORDER_ITEM_VOID = gql`
  mutation ManagerRequestOrderItemVoid($input: RequestOrderItemVoidInput!) {
    requestOrderItemVoid(input: $input) {
      id
      restaurantId
      items {
        _id
        voidRequests {
          requestId
          quantity
          reason
          status
        }
      }
    }
  }
`;

const OVERDUE_ORDER_STATUSES = new Set(["pending", "confirmed", "preparing", "ready"]);

const ACTIVE_ORDER_HIDDEN_STATUSES = new Set([
  "served",
  "completed",
  "cancelled",
  "failed",
]);
const PREP_ITEM_HIDDEN_STATUSES = new Set(["served", "cancelled", "returned"]);
const PREP_ITEM_ACTIVE_STATUSES = new Set([
  "pending",
  "confirmed",
  "customer_attached",
  "preparing",
]);

const normalizeStatus = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();
const normalizeId = (value) => (value ? String(value) : null);
const normalizeTableCode = (value) =>
  String(value || "")
    .trim()
    .toUpperCase();
const normalizePrepStation = (value) => {
  const station = normalizeStatus(value);
  return ["kitchen", "bar"].includes(station) ? station : null;
};
const getItemStation = (item) =>
  normalizePrepStation(item?.station || item?.prepStation);
const isVisiblePrepItem = (item) =>
  Boolean(item) && !PREP_ITEM_HIDDEN_STATUSES.has(normalizeStatus(item?.status));
const matchesPrepStation = (item, stationMode) =>
  stationMode === "all" || getItemStation(item) === stationMode;

const isParentTableSession = (order) => order?.orderKind === "table_session";

const isPaidOrder = (order) => {
  const statuses = [order?.orderPaymentStatus, order?.payment?.status]
    .map((value) => normalizeStatus(value))
    .filter(Boolean);
  return statuses.includes("paid");
};

const resolveKitchenActionOrderId = (order, fallbackId = null) => {
  if (!order || isParentTableSession(order)) return null;
  return (
    normalizeId(order?.sourceOrderId || order?.actionOrderId || order?.id) ||
    normalizeId(fallbackId)
  );
};

const ACTIVE_ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Chờ xác nhận" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "preparing", label: "Đang chuẩn bị" },
  { value: "ready", label: "Sẵn sàng" },
];
const KITCHEN_STATUS_FILTER_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "pending", label: "Chờ xác nhận" },
  { value: "remote_staff_pending", label: "Từ xa" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "preparing", label: "Đang chuẩn bị" },
  { value: "ready", label: "Sẵn sàng" },
];
const PREP_STATION_OPTIONS = [
  { value: "kitchen", label: "Bếp chính", shortLabel: "Bếp" },
  { value: "bar", label: "Quầy bar", shortLabel: "Bar" },
  { value: "all", label: "Tổng hợp", shortLabel: "Tất cả" },
];
const PREP_STATION_META = {
  kitchen: {
    title: "MÀN HÌNH BẾP",
    emptyTitle: "Bếp chính chưa có món cần xử lý.",
    emptyCopy: "Món mới vào bếp sẽ được đồng bộ realtime tại đây.",
  },
  bar: {
    title: "MÀN HÌNH QUẦY BAR",
    emptyTitle: "Quầy bar chưa có món cần xử lý.",
    emptyCopy: "Đồ uống và món thuộc quầy bar sẽ được đồng bộ realtime tại đây.",
  },
  all: {
    title: "BẾP & QUẦY BAR",
    emptyTitle: "Chưa có món cần xử lý.",
    emptyCopy: "Bếp và quầy bar đang chờ món mới được đồng bộ realtime.",
  },
};
const CHIP_SIZE_OPTIONS = [
  { value: "s", label: "Nhỏ" },
  { value: "m", label: "Vừa" },
  { value: "l", label: "Lớn" },
];
const getBatchSessionKey = (order) => {
  const tableCode = normalizeTableCode(order?.tableCode);
  if (order?.orderType !== "dine_in" || !tableCode) return null;
  const sessionId =
    normalizeId(order?.rootOrderId) ||
    normalizeId(order?.parentOrderId) ||
    normalizeId(order?.id);
  if (!sessionId) return null;
  return `${normalizeId(order?.restaurantId) || ""}:${tableCode}:${sessionId}`;
};

/* ---------------- Component: DishSummaryPanel ---------------- */
const DishSummaryPanel = ({
  dishes,
  activeKey,
  onDishClick,
  onClearHighlight,
  size = "m",
}) => {
  const [collapsed, setCollapsed] = useState(() => globalThis.matchMedia?.("(max-width: 720px), (max-height: 520px)")?.matches ?? false);

  if (!dishes || dishes.length === 0) return null;
  const hasHighlight = !!activeKey;

  const formatPortion = (value) => {
    if (value == null) return "";
    const num = Number(value);
    if (!Number.isFinite(num)) return String(value);
    return Number.isInteger(num)
      ? num.toString()
      : num.toString().replace(/\.0+$/, "");
  };

  return (
    <div className={`om-summary ${collapsed ? "om-summary--collapsed" : ""}`}>
      <div className="om-summary__header">
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="om-summary__toggle"
          aria-expanded={!collapsed}
        >
          <ChefHat size={18} />
          <span>Tóm tắt món cần làm ({dishes.length})</span>
          <span className="om-summary__arrow">{collapsed ? "▼" : "▲"}</span>
        </button>

        {!collapsed && hasHighlight && (
          <button
            type="button"
            onClick={onClearHighlight}
            className="om-summary__clear-btn"
          >
            Bỏ chọn
          </button>
        )}
      </div>

      {!collapsed && (
        <div className="om-summary__list custom-scrollbar">
          {dishes.map((dish) => {
            const isActive = activeKey === dish.key;
            let qtyLabel = "";

            if (dish.unit === "kg") {
              const portions = dish.portions || [];
              if (portions.length === 0) qtyLabel = "";
              else if (portions.length <= 4)
                qtyLabel = portions.map(formatPortion).join("/") + "kg";
              else {
                const visible = portions.slice(0, 4);
                qtyLabel =
                  visible.map(formatPortion).join("/") +
                  ` +${portions.length - 4}kg`;
              }
            } else {
              qtyLabel = dish.totalCount ?? 0;
            }

            return (
              <button
                key={dish.key}
                type="button"
                onClick={() => onDishClick(dish)}
                aria-pressed={isActive}
                className={`om-chip om-chip--${size} ${
                  isActive ? "om-chip--active" : ""
                }`}
              >
                <span className="om-chip__name">{dish.name}</span>
                <span className="om-chip__qty">{qtyLabel}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const RejectOrderDialog = ({
  open,
  orderLabel,
  reason,
  error,
  loading = false,
  onReasonChange,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      className="om-reject-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="om-reject-dialog-title"
    >
      <button
        type="button"
        className="om-reject-dialog__backdrop"
        onClick={onCancel}
        disabled={loading}
        aria-label="Đóng hộp thoại từ chối đơn"
      />
      <form
        className="om-reject-dialog__panel"
        onSubmit={(event) => {
          event.preventDefault();
          if (!loading) onConfirm?.();
        }}
      >
        <div className="om-reject-dialog__header">
          <span className="om-reject-dialog__eyebrow">Từ chối đơn</span>
          <h2 id="om-reject-dialog-title">Nhập lý do từ chối đơn</h2>
          {orderLabel && (
            <p>
              Đơn <strong>{orderLabel}</strong> sẽ được gửi trạng thái từ chối.
            </p>
          )}
        </div>

        <label className="om-reject-dialog__field">
          <span>Lý do từ chối</span>
          <textarea
            value={reason}
            onChange={(event) => onReasonChange?.(event.target.value)}
            placeholder="Ví dụ: Món đã hết, khách đặt sai chi nhánh..."
            rows={4}
            readOnly={loading}
            autoFocus
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "om-reject-dialog-error" : undefined}
          />
        </label>

        {error && (
          <p id="om-reject-dialog-error" className="om-reject-dialog__error" role="alert">
            {error}
          </p>
        )}

        <div className="om-reject-dialog__actions">
          <button
            type="button"
            className="om-reject-dialog__cancel"
            onClick={onCancel}
            disabled={loading}
          >
            Hủy
          </button>
          <button
            type="submit"
            className="om-reject-dialog__confirm"
            disabled={loading}
          >
            {loading ? "Đang từ chối..." : "Xác nhận từ chối"}
          </button>
        </div>
      </form>
    </div>
  );
};

/* ---------------- Main Component ---------------- */
const OrderManagement = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showFutureOrders, setShowFutureOrders] = useState(false);
  const [historyCustomerContext, setHistoryCustomerContext] = useState({
    customerId: "",
    customerName: "",
  });
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [rejectDialog, setRejectDialog] = useState({
    open: false,
    orderId: null,
    reason: "",
    error: "",
    loading: false,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [tableFilter, setTableFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("oldest");

  const [focusMode, setFocusMode] = useState(false);
  const [additionalFiltersOpen, setAdditionalFiltersOpen] = useState(false);
  const [kitchenStatusFilter, setKitchenStatusFilter] = useState("");
  const kitchenToggleRef = useRef(null);
  const kitchenExitRef = useRef(null);
  const wasInKitchenRef = useRef(false);
  const [now, setNow] = useState(Date.now);
  const priorityHeadingRef = useRef(null);
  const [stationMode, setStationMode] = useState("kitchen");
  const [highlightDishKey, setHighlightDishKey] = useState(null);
  const [highlightedOrderIds, setHighlightedOrderIds] = useState([]);

  const { showNotification } = useNotification?.() || {
    showNotification: () => {},
  };
  const {
    restaurantOptions: restaurantList,
    restaurantsLoading,
    error: restaurantsError,
    refetch: refetchRestaurants,
    selectedRestaurantId,
    setSelectedRestaurantId,
  } = useManagerRestaurantSelection();
  const {
    data: ordersData,
    loading: ordersLoading,
    error: ordersError,
    variables: orderQueryVariables,
    refetch: refreshOrders,
  } = useQuery(ORDERS_BY_RESTAURANT_NOW, {
    variables: { restaurantId: selectedRestaurantId, limit: 100 },
    skip: !selectedRestaurantId,
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: true,
  });
  const [mutUpdateOrderStatus] = useMutation(UPDATE_ORDER_STATUS);
  const [mutConfirmIncomingOrder] = useMutation(CONFIRM_INCOMING_ORDER);
  const [mutRejectIncomingOrder] = useMutation(REJECT_INCOMING_ORDER);
  const [mutCreateTempBillJob] = useMutation(CREATE_TEMP_BILL_PRINT_JOB);
  const [mutRequestOrderItemVoid] = useMutation(REQUEST_ORDER_ITEM_VOID);

  const [timeSettings, setTimeSettings] = useState({
    warn: 10,
    danger: 20,
    critical: 30,
  });
  const [hiddenOrderIds, setHiddenOrderIds] = useState([]);
  const [chipSize, setChipSize] = useState("m");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [timeColors, setTimeColors] = useState({
    ok: "#16a34a",
    warn: "#eab308",
    danger: "#f97316",
    critical: "#b91c1c",
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem("orderSettings");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.timeSettings) setTimeSettings(parsed.timeSettings);
        if (parsed.chipSize) setChipSize(parsed.chipSize);
        if (parsed.timeColors) setTimeColors(parsed.timeColors);
      }
    } catch (e) {
      console.warn(e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "orderSettings",
        JSON.stringify({ timeSettings, chipSize, timeColors }),
      );
    } catch (e) {
      void e;
    }
  }, [timeSettings, chipSize, timeColors]);

  const {
    updateItemStatus,
    fetchOrderById,
    reviewOrderItemVoid,
    requestOrderItemReturn,
    reviewOrderItemReturn,
  } = useOrderManagement();

  const openOrderDetailById = useCallback(
    async (orderId) => {
      if (!orderId || typeof fetchOrderById !== "function") return;
      const result = await fetchOrderById(orderId);
      if (result?.success && result?.data) {
        setSelectedOrder({
          ...result.data,
          actionOrderId: resolveKitchenActionOrderId(result.data, result.data.id),
        });
        return;
      }
      showNotification(
        "Chưa thể mở chi tiết đơn hàng. Vui lòng kiểm tra quyền truy cập và thử lại.",
        "error",
      );
    },
    [fetchOrderById, showNotification],
  );

  useEffect(() => {
    const openFromQuery = (query = {}) => {
      const orderId = String(query?.orderId || "").trim();
      const restaurantId = String(query?.restaurantId || "").trim();
      const customerId = String(query?.customerId || "").trim();
      const customerName = String(query?.customerName || "").trim();
      if (
        restaurantId &&
        selectedRestaurantId &&
        restaurantId !== String(selectedRestaurantId)
      ) {
        return;
      }
      if (!orderId && (customerId || customerName)) {
        setHistoryCustomerContext({ customerId, customerName });
        setShowHistory(true);
      }
      if (orderId) void openOrderDetailById(orderId);
    };

    const params = new URLSearchParams(window.location.search);
    openFromQuery({
      orderId: params.get("orderId"),
      restaurantId: params.get("restaurantId"),
      customerId: params.get("customerId"),
      customerName: params.get("customerName"),
    });

    const handleNavigationQuery = (event) => {
      if (event?.detail?.page !== "orders") return;
      openFromQuery(event.detail.query);
    };
    window.addEventListener("manager:navigation-query", handleNavigationQuery);
    return () =>
      window.removeEventListener(
        "manager:navigation-query",
        handleNavigationQuery,
      );
  }, [openOrderDetailById, selectedRestaurantId]);

  const closeSelectedOrder = useCallback(() => {
    setSelectedOrder(null);
    const params = new URLSearchParams(window.location.search);
    if (!params.has("orderId")) return;
    params.delete("orderId");
    params.delete("customerId");
    params.delete("customerName");
    const search = params.toString() ? `?${params.toString()}` : "";
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${search}${window.location.hash}`,
    );
  }, []);

  const closeHistory = useCallback(() => {
    setShowHistory(false);
    setHistoryCustomerContext({ customerId: "", customerName: "" });
    const params = new URLSearchParams(window.location.search);
    params.delete("customerId");
    params.delete("customerName");
    const search = params.toString() ? `?${params.toString()}` : "";
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${search}${window.location.hash}`,
    );
  }, []);

  const refetchOrders = useCallback(
    () => {
      if (!selectedRestaurantId) return Promise.resolve();
      // Apollo reports read failures through ordersError, separately from the mutation result.
      return refreshOrders().catch(() => undefined);
    },
    [refreshOrders, selectedRestaurantId],
  );

  const orders = useMemo(() => {
    const nodes =
      ordersData?.ordersByRestaurantNow?.edges?.map((edge) => edge.node) || [];
    return nodes
      .filter((order) => selectedRestaurantId && String(order.restaurantId) === selectedRestaurantId)
      .map((order) => ({
        ...order,
        actionOrderId: resolveKitchenActionOrderId(order, order.id),
      }));
  }, [ordersData, selectedRestaurantId]);

  useEffect(() => {
    setHiddenOrderIds([]);
  }, [selectedRestaurantId]);

  useEffect(() => {
    setHighlightDishKey(null);
    setHighlightedOrderIds([]);
  }, [stationMode, kitchenStatusFilter, focusMode]);

  useSocketOrder(selectedRestaurantId, {
    onAny: (evt) => {
      if (evt?.order?.tableCode) {
        showNotification(
          `Realtime: ${evt.type} (${evt.order.tableCode})`,
          "info",
        );
      }
      void refetchOrders();
    },
    onCustomerPaymentRequested: (evt) => {
      const label =
        evt?.tableCode ||
        evt?.trackingCode ||
        evt?.order?.trackingCode ||
        "không rõ bàn";
      showNotification(`Khách yêu cầu thanh toán (${label})`, "warning");
    },
    onCustomerStaffCallRequested: (evt) => {
      const label =
        evt?.tableCode ||
        evt?.trackingCode ||
        evt?.order?.trackingCode ||
        "không rõ bàn";
      const reason = evt?.message ? `: ${evt.message}` : "";
      showNotification(`Khách cần hỗ trợ (${label})${reason}`, "warning");
    },
  });

  useEffect(() => {
    document.body.classList.toggle("order-kitchen-active", focusMode);

    if (!focusMode) {
      return () => {
        document.body.classList.remove("order-kitchen-active");
      };
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.classList.remove("order-kitchen-active");
      document.body.style.overflow = previousOverflow;
    };
  }, [focusMode]);

  useEffect(() => {
    if (focusMode) kitchenExitRef.current?.focus({ preventScroll: true });
    if (!focusMode && wasInKitchenRef.current) kitchenToggleRef.current?.focus({ preventScroll: true });
    wasInKitchenRef.current = focusMode;
  }, [focusMode]);

  const orderDialogOpen = Boolean(selectedOrder || selectedItem || rejectDialog.open ||
    showHistory || isSettingsOpen || showNewOrderModal || showFutureOrders);

  useEffect(() => {
    const onKey = (e) => {
      // A dialog can close synchronously before the same key event reaches window.
      const startedInDialog = e.target instanceof Element && e.target.closest('[role="dialog"]');
      if (orderDialogOpen || startedInDialog || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape" && focusMode) {
        setFocusMode(false);
        return;
      }
      const tagName = (e.target?.tagName || "").toLowerCase();

      if (
        ["input", "textarea", "select"].includes(tagName) ||
        e.target?.isContentEditable
      ) {
        return;
      }

      if (!e.repeat && e.key.toLowerCase() === "f") setFocusMode((s) => !s);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusMode, orderDialogOpen]);

  const activeOrders = useMemo(
    () =>
      (orders || []).filter((order) => {
        const currentStatus = normalizeStatus(order?.currentStatus);
        return (
          !isParentTableSession(order) &&
          !isPaidOrder(order) &&
          !ACTIVE_ORDER_HIDDEN_STATUSES.has(currentStatus) &&
          !hiddenOrderIds.includes(order.id)
        );
      }),
    [orders, hiddenOrderIds],
  );

  const stationQueueCounts = useMemo(() => {
    const counts = { kitchen: 0, bar: 0, all: 0 };
    activeOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        if (
          !isVisiblePrepItem(item) ||
          !PREP_ITEM_ACTIVE_STATUSES.has(normalizeStatus(item?.status))
        ) {
          return;
        }
        counts.all += 1;
        const station = getItemStation(item);
        if (station) counts[station] += 1;
      });
    });
    return counts;
  }, [activeOrders]);

  const normalizeText = (value) => {
    if (!value) return "";
    return String(value)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  const isRemoteStaffPendingOrder = useCallback((order) => {
    if (!order) return false;
    const typeOk = ["delivery", "takeaway"].includes(order.orderType);
    const statusOk = normalizeStatus(order.currentStatus) === "pending";
    const meta = order.clientMeta || {};
    const source = String(meta.source || meta.clientSource || "").toLowerCase();
    const channel = String(meta.channel || "").toLowerCase();
    const clientType = String(meta.clientType || "").toLowerCase();
    return (
      typeOk &&
      statusOk &&
      [source, channel, clientType].includes("staff_remote")
    );
  }, []);

  const filteredOrders = useMemo(() => {
    if (focusMode) return activeOrders;
    const raw = searchTerm || "";
    const q = normalizeText(raw);
    const endsWithSpace = /\s$/.test(raw);
    const singleToken = q && !q.includes(" ");

    const matchesStatus = (order) => {
      if (statusFilter === "remote_staff_pending") {
        return isRemoteStaffPendingOrder(order);
      }
      return (
        !statusFilter || normalizeStatus(order.currentStatus) === statusFilter
      );
    };
    const matchesTableType = (order) =>
      !tableFilter || order.orderType === tableFilter;
    const matchesDate = (order) => {
      const created = order?.createdAt ? new Date(order.createdAt) : null;
      if (!created || Number.isNaN(created.getTime())) {
        return !dateFrom && !dateTo;
      }
      if (dateFrom) {
        const from = new Date(`${dateFrom}T00:00:00`);
        if (created < from) return false;
      }
      if (dateTo) {
        const to = new Date(`${dateTo}T23:59:59`);
        if (created > to) return false;
      }
      return true;
    };

    if (!q) {
      return activeOrders.filter(
        (order) =>
          matchesStatus(order) && matchesTableType(order) && matchesDate(order),
      );
    }

    if (endsWithSpace && singleToken) {
      return activeOrders.filter((order) => {
        const table = normalizeText(order.tableCode);
        const code = normalizeText(order.orderCode);
        const id = normalizeText(order.id);
        return (
          (table === q || code === q || id === q || id.endsWith(q)) &&
          matchesStatus(order) &&
          matchesTableType(order) &&
          matchesDate(order)
        );
      });
    }

    const tokens = q.split(" ");
    return activeOrders.filter((order) => {
      const combined = [
        order.id,
        order.orderCode,
        order.tableCode,
        order.user?.fullName,
        order.note,
        order.user?.phone,
        ...(order.items || []).map((item) => item.name),
      ]
        .map(normalizeText)
        .join(" ");
      return (
        tokens.every((token) => combined.includes(token)) &&
        matchesStatus(order) &&
        matchesTableType(order) &&
        matchesDate(order)
      );
    });
  }, [
    activeOrders,
    searchTerm,
    statusFilter,
    tableFilter,
    dateFrom,
    dateTo,
    isRemoteStaffPendingOrder,
    focusMode,
  ]);

  const orderedFilteredOrders = useMemo(() => {
    const sorted = [...filteredOrders].sort((a, b) => {
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (ta !== tb) return !focusMode && sortBy === "newest" ? tb - ta : ta - tb;
      return String(a.orderCode || a.id || "").localeCompare(
        String(b.orderCode || b.id || ""),
      );
    });
    return sorted;
  }, [filteredOrders, focusMode, sortBy]);

  const batchIndexByOrderId = useMemo(() => {
    const map = new Map();
    const groups = new Map();

    for (const order of activeOrders || []) {
      const groupKey = getBatchSessionKey(order);
      if (!groupKey) continue;
      if (!groups.has(groupKey)) groups.set(groupKey, []);
      groups.get(groupKey).push(order);
    }

    for (const ordersInSession of groups.values()) {
      const sorted = [...ordersInSession].sort((a, b) => {
        const ta = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (ta !== tb) return ta - tb;
        const codeCompare = String(a?.orderCode || "").localeCompare(
          String(b?.orderCode || ""),
        );
        if (codeCompare !== 0) return codeCompare;
        return String(a?.id || "").localeCompare(String(b?.id || ""));
      });

      sorted.forEach((order, index) => {
        if (order?.id) {
          map.set(order.id, index + 1);
        }
      });
    }

    return map;
  }, [activeOrders]);

  const displayOrders = useMemo(
    () =>
      orderedFilteredOrders
        .map((order) => {
          const matchesFocusItemStatus = (item) => {
            if (!kitchenStatusFilter) return true;
            if (kitchenStatusFilter === "remote_staff_pending") {
              return isRemoteStaffPendingOrder(order);
            }
            return normalizeStatus(item?.status) === kitchenStatusFilter;
          };
          const items = focusMode
            ? (order.items || []).filter(
                (item) =>
                  isVisiblePrepItem(item) &&
                  matchesPrepStation(item, stationMode) &&
                  matchesFocusItemStatus(item),
              )
            : order.items;
          if (focusMode && items.length === 0) return null;
          return {
            ...order,
            items,
            actionOrderId: resolveKitchenActionOrderId(order, order.id),
            batchDisplayIndex: batchIndexByOrderId.get(order.id) || null,
          };
        })
        .filter(Boolean),
    [
      orderedFilteredOrders,
      batchIndexByOrderId,
      focusMode,
      stationMode,
      kitchenStatusFilter,
      isRemoteStaffPendingOrder,
    ],
  );

  const trackWaitTime = !focusMode && displayOrders.length > 0;
  useEffect(() => {
    if (!trackWaitTime) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, [trackWaitTime]);

  const { priorityOrders, remainingOrders } = useMemo(() => {
    if (focusMode) return { priorityOrders: [], remainingOrders: displayOrders };

    const priorityOrders = [];
    const remainingOrders = [];
    const { warn } = normalizeTimeThresholds(timeSettings);
    for (const order of displayOrders) {
      const status = normalizeStatus(order.currentStatus);
      const isOverdue =
        OVERDUE_ORDER_STATUSES.has(status) &&
        minutesSince(order.createdAt, now) >= warn;
      if (status === "pending" || isOverdue) {
        priorityOrders.push({ order, isOverdue });
      } else {
        remainingOrders.push(order);
      }
    }
    return { priorityOrders, remainingOrders };
  }, [displayOrders, focusMode, now, timeSettings]);

  const focusItemCount = useMemo(
    () =>
      displayOrders.reduce(
        (total, order) => total + (order.items || []).length,
        0,
      ),
    [displayOrders],
  );
  const activeStationMeta = PREP_STATION_META[stationMode];

  const handleExportCsv = useCallback(() => {
    const rows = orderedFilteredOrders.map((order) => ({
      orderCode: order.orderCode || order.id,
      tableCode: order.tableCode || "",
      orderType: order.orderType || "",
      status: order.currentStatus || "",
      paymentStatus: order.payment?.status || order.orderPaymentStatus || "",
      paymentMethod: order.payment?.method || "",
      subtotal: order.totals?.subtotal || 0,
      discount: order.totals?.discount || 0,
      voucherCode: order.totals?.voucherCode || "",
      promotionId: order.totals?.promotionId || "",
      discountReason: order.totals?.discountReason || "",
      shippingFee: order.totals?.shippingFee || 0,
      total: order.totals?.grandTotal || 0,
      createdAt: order.createdAt || "",
    }));
    const header = [
      "orderCode",
      "tableCode",
      "orderType",
      "status",
      "paymentStatus",
      "paymentMethod",
      "subtotal",
      "discount",
      "voucherCode",
      "promotionId",
      "discountReason",
      "shippingFee",
      "total",
      "createdAt",
    ];
    const csvRows = rows.map((row) =>
      header
        .map((key) => `"${String(row[key] ?? "").replaceAll('"', '""')}"`)
        .join(","),
    );
    const csv = [header.join(","), ...csvRows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${selectedRestaurantId || "all"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [orderedFilteredOrders, selectedRestaurantId]);

  const dishSummaries = useMemo(() => {
    const map = new Map();
    displayOrders.forEach((order) => {
      const createdAtMs = order.createdAt
        ? new Date(order.createdAt).getTime()
        : Date.now();
      (order.items || []).forEach((item) => {
        if (!isVisiblePrepItem(item)) return;
        const name = item.name || "Món không tên";
        const unit = item.unit || "portion";
        const dishId = item.dishId || item.menuId || name;
        const key = `${dishId}-${unit}-${name}`;

        if (!map.has(key)) {
          map.set(key, {
            key,
            dishId,
            name,
            unit,
            totalCount: 0,
            portions: [],
            orderIds: new Set(),
            earliestCreatedAt: createdAtMs,
          });
        }
        const summary = map.get(key);
        const qty = Number(item.quantity || 0);
        if (createdAtMs < summary.earliestCreatedAt) {
          summary.earliestCreatedAt = createdAtMs;
        }
        if (unit === "kg" && qty > 0) summary.portions.push(qty);
        else if (qty > 0) summary.totalCount += qty;
        if (order.id) summary.orderIds.add(order.id);
      });
    });

    return Array.from(map.values())
      .map((dish) => ({ ...dish, orderIds: Array.from(dish.orderIds) }))
      .sort((a, b) => {
        const ta = a.earliestCreatedAt;
        const tb = b.earliestCreatedAt;
        if (ta !== tb) return ta - tb;
        return (
          b.orderIds.length - a.orderIds.length ||
          (b.totalCount || 0) - (a.totalCount || 0) ||
          a.name.localeCompare(b.name, "vi")
        );
      });
  }, [displayOrders]);

  const visibleStatusCounts = useMemo(() => {
    const counts = new Map();
    if (focusMode) return counts;
    for (const order of displayOrders) {
      const status = normalizeStatus(order.currentStatus);
      const key = ACTIVE_ORDER_STATUS_OPTIONS.some(({ value }) => value === status)
        ? status
        : "other";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }, [displayOrders, focusMode]);

  const hasOrderFilters = Boolean(
    searchTerm || statusFilter || tableFilter || dateFrom || dateTo || sortBy !== "oldest",
  );
  const hasAdditionalFilters = Boolean(tableFilter || dateFrom || dateTo || sortBy !== "oldest");
  const hasCurrentScope = Boolean(
    selectedRestaurantId && orderQueryVariables?.restaurantId === selectedRestaurantId,
  );
  const loadError = selectedRestaurantId
    ? hasCurrentScope && !ordersLoading && ordersError
    : !restaurantsLoading && restaurantsError;
  const showOrderCounts = Boolean(hasCurrentScope && ordersData?.ordersByRestaurantNow && !loadError);
  const orderListLoading = selectedRestaurantId
    ? !loadError && !showOrderCounts
    : restaurantsLoading;
  const orderListRefreshing = showOrderCounts && ordersLoading;
  const canRetry = loadError && !isForbiddenError(loadError) && !isUnauthenticatedError(loadError);
  const emptyFilter = focusMode ? kitchenStatusFilter : hasOrderFilters && activeOrders.length > 0;
  const clearOrderFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
    setTableFilter("");
    setDateFrom("");
    setDateTo("");
    setSortBy("oldest");
  };

  const mergeSelectedOrderMetadata = useCallback(
    (updatedOrder, fallbackOrder = null) => {
      const source = fallbackOrder || selectedOrder || null;
      return {
        ...(updatedOrder || {}),
        actionOrderId:
          resolveKitchenActionOrderId(source, updatedOrder?.id) ||
          updatedOrder?.id,
        batchDisplayIndex:
          source?.batchDisplayIndex ??
          batchIndexByOrderId.get(updatedOrder?.id) ??
          null,
      };
    },
    [batchIndexByOrderId, selectedOrder],
  );

  const handleUpdateStatus = useCallback(
    async (orderId, status, extraNote = "") => {
      const order = displayOrders.find(
        (item) => item.id === orderId || item.actionOrderId === orderId,
      );
      const targetOrderId = resolveKitchenActionOrderId(order, orderId);
      if (!targetOrderId || !status) return;
      try {
        const { data } = await mutUpdateOrderStatus({
          variables: {
            input: {
              id: targetOrderId,
              restaurantId: selectedRestaurantId,
              status,
              note: extraNote,
            },
          },
        });
        const updated = data?.updateOrderStatus;
        if (!updated) throw new Error("Không thể cập nhật đơn hàng. Vui lòng thử lại.");
        setSelectedOrder((prev) => {
          if (!prev) return prev;
          if (
            prev?.id !== order?.id &&
            prev?.actionOrderId !== targetOrderId &&
            prev?.id !== targetOrderId
          ) {
            return prev;
          }
          return {
            ...prev,
            currentStatus: status,
            updatedAt: updated?.updatedAt,
          };
        });
        if (ACTIVE_ORDER_HIDDEN_STATUSES.has(normalizeStatus(status))) {
          const hiddenId = order?.id || targetOrderId;
          setHiddenOrderIds((prev) =>
            prev.includes(hiddenId) ? prev : [...prev, hiddenId],
          );
        }
        showNotification(ORDER_STATUS_FEEDBACK[status] || "Đã cập nhật đơn hàng", "success");
        await refetchOrders();
      } catch (err) {
        showNotification(orderActionError(err, "Không thể cập nhật đơn hàng. Vui lòng thử lại."), "error");
      }
    },
    [
      displayOrders,
      mutUpdateOrderStatus,
      refetchOrders,
      selectedRestaurantId,
      showNotification,
    ],
  );

  const handleUpdateItemStatus = useCallback(
    (orderId, itemKey, nextStatus) => {
      const order = activeOrders.find(
        (item) => item.id === orderId || item.actionOrderId === orderId,
      );
      const targetOrderId =
        resolveKitchenActionOrderId(order, orderId) || normalizeId(orderId);
      if (!targetOrderId) return;
      return updateItemStatus({
        orderId: targetOrderId,
        itemKey,
        status: nextStatus,
        restaurantId: selectedRestaurantId,
        tableCode: order?.tableCode,
        itemsSnapshot: order?.items,
        afterSuccess: async (updated) => {
          if (updated) {
            setSelectedOrder(mergeSelectedOrderMetadata(updated, order));
          }
          await refetchOrders();
        },
      });
    },
    [
      activeOrders,
      mergeSelectedOrderMetadata,
      refetchOrders,
      selectedRestaurantId,
      updateItemStatus,
    ],
  );

  const handleDishClick = useCallback((dish) => {
    if (!dish) return;
    setHighlightDishKey(dish.key);
    setHighlightedOrderIds(dish.orderIds || []);
    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        const cards = Array.from(document.querySelectorAll("[data-order-id]"));
        const matched = cards.find((el) =>
          (dish.orderIds || []).includes(el.getAttribute("data-order-id")),
        );
        if (matched) {
          matched.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    }
  }, []);

  const handleClearHighlight = useCallback(() => {
    setHighlightDishKey(null);
    setHighlightedOrderIds([]);
  }, []);

  const rejectDialogOrder = useMemo(
    () =>
      displayOrders.find(
        (item) =>
          item.id === rejectDialog.orderId ||
          item.actionOrderId === rejectDialog.orderId,
      ) || null,
    [displayOrders, rejectDialog.orderId],
  );

  const handleRejectOrder = useCallback((orderId) => {
    setRejectDialog({
      open: true,
      orderId,
      reason: "",
      error: "",
      loading: false,
    });
  }, []);

  const handleCloseRejectDialog = useCallback(() => {
    setRejectDialog({
      open: false,
      orderId: null,
      reason: "",
      error: "",
      loading: false,
    });
  }, []);

  const handleRejectReasonChange = useCallback((reason) => {
    setRejectDialog((prev) => ({ ...prev, reason, error: "" }));
  }, []);

  const handleConfirmRejectOrder = useCallback(async () => {
    const reason = rejectDialog.reason.trim();
    if (!reason) {
      setRejectDialog((prev) => ({
        ...prev,
        error: "Vui lòng nhập lý do từ chối đơn.",
      }));
      return;
    }

    const order = rejectDialogOrder;
    const targetOrderId = resolveKitchenActionOrderId(
      order,
      rejectDialog.orderId,
    );
    if (!targetOrderId) return;

    setRejectDialog((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const { data } = await mutRejectIncomingOrder({
        variables: {
          input: {
            id: targetOrderId,
            restaurantId: selectedRestaurantId,
            reason,
          },
        },
      });
      if (!data?.rejectIncomingOrder?.order) throw new Error("Không thể từ chối đơn. Vui lòng thử lại.");
      showNotification("Đã từ chối đơn từ xa", "success");
      handleCloseRejectDialog();
      await refetchOrders();
    } catch (err) {
      setRejectDialog((prev) => ({
        ...prev,
        loading: false,
        error: orderActionError(err, "Không thể từ chối đơn. Vui lòng thử lại."),
      }));
    }
  }, [
    handleCloseRejectDialog,
    mutRejectIncomingOrder,
    refetchOrders,
    rejectDialog.orderId,
    rejectDialog.reason,
    rejectDialogOrder,
    selectedRestaurantId,
    showNotification,
  ]);

  const handleConfirmRemoteOrder = useCallback(
    async (orderId) => {
      const order = displayOrders.find(
        (item) => item.id === orderId || item.actionOrderId === orderId,
      );
      const targetOrderId = resolveKitchenActionOrderId(order, orderId);
      if (!targetOrderId || !selectedRestaurantId) return;
      try {
        const { data } = await mutConfirmIncomingOrder({
          variables: {
            input: { id: targetOrderId, restaurantId: selectedRestaurantId },
          },
        });
        if (!data?.confirmIncomingOrder?.order) throw new Error("Không thể xác nhận đơn từ xa. Vui lòng thử lại.");
        showNotification("Đã xác nhận đơn từ xa", "success");
        await refetchOrders();
      } catch (error) {
        showNotification(orderActionError(error, "Không thể xác nhận đơn từ xa. Vui lòng thử lại."), "error");
      }
    },
    [displayOrders, mutConfirmIncomingOrder, refetchOrders, selectedRestaurantId, showNotification],
  );

  const handleCreateTemporaryBill = useCallback(
    async (order) => {
      const targetOrderId = resolveKitchenActionOrderId(order, order?.id);
      if (!targetOrderId || !selectedRestaurantId) return;
      const fallback = "Không thể gửi lệnh in tạm tính. Vui lòng thử lại.";
      try {
        const { data } = await mutCreateTempBillJob({
          variables: {
            input: { orderId: targetOrderId, restaurantId: selectedRestaurantId },
          },
        });
        const result = data?.createTemporaryBillPrintJob;
        if (result?.ok !== true) {
          showNotification(toUserFacingErrorMessage(result?.message, fallback), "error");
          return;
        }
        showNotification("Đã gửi lệnh in tạm tính", "success");
      } catch (error) {
        const message = error?.message === "Only confirmed orders can be printed"
          ? "Chỉ in tạm tính cho đơn đã xác nhận."
          : orderActionError(error, fallback);
        showNotification(message, "error");
      }
    },
    [mutCreateTempBillJob, selectedRestaurantId, showNotification],
  );

  const handleReviewItemVoid = useCallback(
    async (payload) => {
      const updatedOrder = await reviewOrderItemVoid(payload);
      if (updatedOrder) {
        setSelectedOrder((prev) =>
          mergeSelectedOrderMetadata(updatedOrder, prev),
        );
        await refetchOrders();
      }
      return updatedOrder;
    },
    [mergeSelectedOrderMetadata, refetchOrders, reviewOrderItemVoid],
  );

  const handleCancelItemImmediately = useCallback(
    async ({ orderId, orderItemId, quantity, reason }) => {
      try {
        const requestResult = await mutRequestOrderItemVoid({
          variables: {
            input: { orderId, orderItemId, quantity, reason },
          },
        });
        const requestedOrder = requestResult?.data?.requestOrderItemVoid;
        const requestedItem = (requestedOrder?.items || []).find(
          (item) => String(item?._id) === String(orderItemId),
        );
        const pendingRequest = [...(requestedItem?.voidRequests || [])]
          .reverse()
          .find((request) => request?.status === "pending");
        if (!pendingRequest?.requestId) {
          throw new Error("Không tìm thấy yêu cầu vừa tạo.");
        }

        const updatedOrder = await reviewOrderItemVoid({
          orderId,
          orderItemId,
          requestId: pendingRequest.requestId,
          approve: true,
          note: `Hủy ngay tại màn hình bếp/POS: ${reason}`,
        });
        if (updatedOrder) {
          setSelectedOrder((previous) =>
            mergeSelectedOrderMetadata(updatedOrder, previous),
          );
          await refetchOrders();
        }
        showNotification("Đã hủy món và cập nhật lại hóa đơn.", "success");
        return updatedOrder;
      } catch {
        showNotification(
          "Chưa thể hủy món. Kiểm tra quyền hủy đơn rồi thử lại.",
          "error",
        );
        throw new Error(
          "Chưa thể hủy món. Kiểm tra quyền hủy đơn rồi thử lại.",
        );
      }
    },
    [
      mergeSelectedOrderMetadata,
      mutRequestOrderItemVoid,
      refetchOrders,
      reviewOrderItemVoid,
      showNotification,
    ],
  );

  const handleRequestItemReturn = useCallback(
    async (payload) => {
      const updatedOrder = await requestOrderItemReturn(payload);
      if (updatedOrder) {
        setSelectedOrder((prev) =>
          mergeSelectedOrderMetadata(updatedOrder, prev),
        );
        await refetchOrders();
      }
      return updatedOrder;
    },
    [mergeSelectedOrderMetadata, refetchOrders, requestOrderItemReturn],
  );

  const handleReviewItemReturn = useCallback(
    async (payload) => {
      const updatedOrder = await reviewOrderItemReturn(payload);
      if (updatedOrder) {
        setSelectedOrder((prev) =>
          mergeSelectedOrderMetadata(updatedOrder, prev),
        );
        await refetchOrders();
      }
      return updatedOrder;
    },
    [mergeSelectedOrderMetadata, refetchOrders, reviewOrderItemReturn],
  );

  return (
    <div
      className={`om-container ${focusMode ? "om-container--focus" : ""}`}
      data-station={focusMode ? stationMode : undefined}
    >
      <div className="om-wrapper">
        {!focusMode ? (
          <section className="om-order-controls" aria-labelledby="om-order-title">
            <header className="om-order-controls__row">
              <h1 id="om-order-title">Quản lý đơn hàng</h1>
              <button type="button" className="om-control-action" ref={kitchenToggleRef} onClick={() => setFocusMode(true)}>
                <ChefHat size={16} aria-hidden="true" /> Chế độ Bếp
              </button>
            </header>

            <div className="om-order-controls__fields" role="group" aria-label="Bộ lọc đơn hàng">
              <label className="om-order-controls__search">
                Tìm đơn hàng
                <input type="search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Mã đơn, khách, bàn, món…" />
              </label>
              <label>
                Chi nhánh
                <select value={selectedRestaurantId || ""}
                  onChange={(e) => setSelectedRestaurantId(e.target.value)}
                  disabled={!restaurantList.length}>
                  {!selectedRestaurantId && <option value="">Chọn chi nhánh</option>}
                  {restaurantList.map((restaurant) => (
                    <option key={getRestaurantId(restaurant)} value={getRestaurantId(restaurant)}>
                      {restaurant.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Trạng thái đơn
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="">Tất cả trạng thái</option>
                  {ACTIVE_ORDER_STATUS_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                  <option value="remote_staff_pending">Đơn từ xa chờ xác nhận</option>
                </select>
              </label>
            </div>

            <div className="om-order-controls__buttons">
              <button type="button" className="om-control-action om-control-action--primary"
                onClick={() => setShowNewOrderModal(true)} disabled={!selectedRestaurantId}>
                <Plus size={16} aria-hidden="true" /> Đơn mới
              </button>
              <button
                type="button"
                className="om-control-action om-order-controls__more"
                aria-expanded={additionalFiltersOpen}
                aria-controls="om-order-extra-filters"
                onClick={() => setAdditionalFiltersOpen((open) => !open)}
              >
                {additionalFiltersOpen ? "Thu gọn bộ lọc" : "Lọc thêm"}
                {hasAdditionalFilters && " · Đang áp dụng"}
              </button>
              <details className="om-order-controls__tools">
                <summary className="om-control-action">Tác vụ khác</summary>
                <div className="om-order-controls__tool-list">
                  <button type="button" className="om-control-action" onClick={() => setShowHistory(true)}>
                    <History size={16} aria-hidden="true" /> Lịch sử
                  </button>
                  <button type="button" className="om-control-action" onClick={() => setShowFutureOrders(true)}
                    disabled={!selectedRestaurantId}>
                    <CalendarClock size={16} aria-hidden="true" /> Đơn đặt trước
                  </button>
                  <button type="button" className="om-control-action" onClick={() => setIsSettingsOpen(true)}>
                    <Settings size={16} aria-hidden="true" /> Cài đặt
                  </button>
                  <button type="button" className="om-control-action" onClick={handleExportCsv}
                    disabled={!showOrderCounts || !displayOrders.length}>
                    <Download size={16} aria-hidden="true" /> Xuất CSV
                  </button>
                </div>
              </details>
              {hasOrderFilters && (
                <button type="button" className="om-control-action" onClick={clearOrderFilters}>
                  Xóa bộ lọc
                </button>
              )}
            </div>

            <div id="om-order-extra-filters" className="om-order-controls__extras"
              role="group" aria-label="Bộ lọc bổ sung" hidden={!additionalFiltersOpen}>
              <label>
                Loại đơn
                <select value={tableFilter} onChange={(e) => setTableFilter(e.target.value)}>
                  <option value="">Tất cả loại</option>
                  <option value="dine_in">Tại bàn</option>
                  <option value="takeaway">Mang về</option>
                  <option value="delivery">Giao hàng</option>
                </select>
              </label>
              <label>
                Sắp xếp đơn hàng
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="oldest">Cũ nhất trước</option>
                  <option value="newest">Mới nhất trước</option>
                </select>
              </label>
              <details className="om-order-controls__dates">
                <summary>Ngày tạo{(dateFrom || dateTo) && " · Đang lọc"}</summary>
                <div>
                  <label>
                    Từ ngày
                    <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                  </label>
                  <label>
                    Đến ngày
                    <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                  </label>
                </div>
              </details>
            </div>

            {showOrderCounts && (
              <div className="om-order-controls__footer">
                {priorityOrders.length > 0 && (
                  <button
                    type="button"
                    className="om-order-queue-shortcut"
                    onClick={() => {
                      priorityHeadingRef.current?.scrollIntoView({ block: "start" });
                      priorityHeadingRef.current?.focus({ preventScroll: true });
                    }}
                  >
                    <span>{priorityOrders.length} đơn cần xử lý</span>
                    <ArrowDown size={16} aria-hidden="true" />
                  </button>
                )}
                <div className="om-order-counts" role="status">
                  <strong>{displayOrders.length.toLocaleString("vi-VN")} đơn đang hiển thị</strong>
                  {visibleStatusCounts.size > 0 && (
                    <ul aria-label="Trạng thái của các đơn đang hiển thị">
                      {ACTIVE_ORDER_STATUS_OPTIONS
                        .filter(({ value }) => visibleStatusCounts.has(value))
                        .map(({ value, label }) => (
                          <li key={value}>
                            <span>{label}</span> <b>{visibleStatusCounts.get(value).toLocaleString("vi-VN")}</b>
                          </li>
                        ))}
                      {visibleStatusCounts.has("other") && (
                        <li><span>Trạng thái khác</span> <b>{visibleStatusCounts.get("other").toLocaleString("vi-VN")}</b></li>
                      )}
                    </ul>
                  )}
                  {ordersData.ordersByRestaurantNow?.pageInfo?.hasNextPage && (
                    <small>Chỉ lọc trong các đơn đã tải. Mở Lịch sử để tra cứu thêm.</small>
                  )}
                </div>
              </div>
            )}
          </section>
        ) : (
          <header className="om-header">
            <div>
              <div className="om-header__focus-title">
                <span className="om-badge-live">LIVE</span>
                <h1>{activeStationMeta.title}</h1>
              </div>
              <div className="om-header__meta" aria-live="polite">
                {showOrderCounts ? (
                  <>
                    <span>{focusItemCount.toLocaleString("vi-VN")} món</span>
                    <span>•</span>
                    <span>{displayOrders.length.toLocaleString("vi-VN")} đơn</span>
                    <span>•</span>
                    <span>Cũ nhất trước</span>
                  </>
                ) : <span>{orderListLoading ? "Đang tải dữ liệu…" : "Chưa có dữ liệu"}</span>}
              </div>
            </div>
            <div className="om-header__actions">
              <button
                type="button"
                onClick={() => setFocusMode(false)}
                ref={kitchenExitRef}
                className="om-btn-focus om-btn-focus--active"
              >
                <Minimize2 size={18} />
                <span>Thoát Bếp</span>
              </button>
            </div>
          </header>
        )}

        {focusMode && (
          <section className="om-toolbar om-toolbar--focus" aria-label="Điều khiển màn hình chế biến">
            <div className="om-toolbar__inner">
              <div className="om-toolbar__filters">
                <div
                  className="om-station-switcher"
                  role="group"
                  aria-label="Khu vực chế biến"
                >
                  {PREP_STATION_OPTIONS.map((option) => {
                    const isActive = stationMode === option.value;
                    const count = showOrderCounts ? stationQueueCounts[option.value] : null;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        className={`om-station-switcher__btn ${
                          isActive ? "om-station-switcher__btn--active" : ""
                        }`}
                        aria-pressed={isActive}
                        aria-label={count === null ? option.label : `${option.label}, ${count} món cần xử lý`}
                        onClick={() => setStationMode(option.value)}
                      >
                        <span>{option.shortLabel}</span>
                        {count !== null && <strong>{count}</strong>}
                      </button>
                    );
                  })}
                </div>
                <label className="om-kitchen-field">
                  Trạng thái món
                  <select value={kitchenStatusFilter} onChange={(e) => setKitchenStatusFilter(e.target.value)}>
                    {KITCHEN_STATUS_FILTER_OPTIONS.map(({ value, label }) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
                <label className="om-kitchen-field">
                  Cỡ thẻ
                  <select value={chipSize} onChange={(e) => setChipSize(e.target.value)}>
                    {CHIP_SIZE_OPTIONS.map(({ value, label }) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </section>
        )}

        {focusMode && showOrderCounts && dishSummaries.length > 0 && (
          <DishSummaryPanel
            dishes={dishSummaries}
            activeKey={highlightDishKey}
            onDishClick={handleDishClick}
            onClearHighlight={handleClearHighlight}
            size={chipSize}
          />
        )}

        <section
          className="om-content"
          aria-label={focusMode ? "Danh sách món theo khu vực" : "Danh sách đơn hàng"}
        >
          {orderListRefreshing && (
            <p className="om-list-status" role="status">
              <Loader2 size={16} aria-hidden="true" /> Đang cập nhật…
            </p>
          )}
          {orderListLoading ? (
            <>
              <p className="om-list-status" role="status">
                <Loader2 size={16} aria-hidden="true" />
                {selectedRestaurantId ? "Đang tải đơn hàng…" : "Đang tải chi nhánh…"}
              </p>
              <div className="om-skeleton-grid" aria-hidden="true">
                {Array.from({ length: 3 }).map((_, index) => (
                  <article className="om-skeleton-card" key={index}>
                    <div className="om-skeleton-card__top" />
                    <div className="om-skeleton-card__line om-skeleton-card__line--wide" />
                    <div className="om-skeleton-card__line" />
                  </article>
                ))}
              </div>
            </>
          ) : loadError ? (
            <div className="om-state om-state--error" role="alert">
              <div className="om-state__icon-bg"><AlertTriangle size={24} aria-hidden="true" /></div>
              <h3>{selectedRestaurantId ? "Không tải được đơn hàng" : "Không tải được chi nhánh"}</h3>
              <p>
                {isForbiddenError(loadError)
                  ? "Bạn không có quyền truy cập dữ liệu này."
                  : isUnauthenticatedError(loadError)
                    ? "Phiên đăng nhập đã hết. Hãy đăng nhập lại."
                    : "Vui lòng thử tải lại."}
              </p>
              {canRetry && (
                <button
                  type="button"
                  className="om-state__action"
                  onClick={() => {
                    if (selectedRestaurantId) void refetchOrders();
                    else void refetchRestaurants?.().catch(() => undefined);
                  }}
                >
                  Thử tải lại
                </button>
              )}
            </div>
          ) : !selectedRestaurantId ? (
            <div className="om-state">
              <div className="om-state__icon-bg"><Store size={24} aria-hidden="true" /></div>
              <h3>{restaurantList.length ? "Chưa chọn chi nhánh" : "Không có chi nhánh khả dụng"}</h3>
              <p>{restaurantList.length ? "Chọn chi nhánh để xem đơn hàng." : "Hãy kiểm tra phạm vi quản lý của tài khoản."}</p>
              {restaurantList.length > 0 && focusMode && (
                <button type="button" className="om-state__action" onClick={() => setFocusMode(false)}>
                  Về trang Đơn hàng
                </button>
              )}
            </div>
          ) : displayOrders.length === 0 ? (
            <div className="om-state om-state--empty">
              <div className="om-state__icon-bg"><Inbox size={24} aria-hidden="true" /></div>
              <h3>
                {emptyFilter
                  ? focusMode ? "Không có món khớp bộ lọc" : "Không có đơn khớp bộ lọc"
                  : focusMode ? activeStationMeta.emptyTitle : "Chưa có đơn đang xử lý"}
              </h3>
              <p>
                {emptyFilter
                  ? "Hãy đổi hoặc xóa bộ lọc để xem thêm."
                  : focusMode ? activeStationMeta.emptyCopy : "Đơn mới của chi nhánh sẽ tự xuất hiện tại đây."}
              </p>
              {emptyFilter && (
                <button
                  type="button"
                  className="om-state__action"
                  onClick={focusMode ? () => setKitchenStatusFilter("") : clearOrderFilters}
                >
                  {focusMode ? "Xóa bộ lọc món" : "Xem tất cả đơn"}
                </button>
              )}
            </div>
          ) : (
            <div className="om-grid">
              {priorityOrders.length > 0 && (
                <h2 className="om-order-queue-title" ref={priorityHeadingRef} tabIndex={-1}>
                  <AlertTriangle size={18} aria-hidden="true" />
                  Cần xử lý <span>{priorityOrders.length} đơn</span>
                </h2>
              )}
              {[
                ...priorityOrders,
                ...(priorityOrders.length && remainingOrders.length
                  ? [{ heading: true }]
                  : []),
                ...remainingOrders.map((order) => ({ order })),
              ].map(({ order, isOverdue, heading }) => heading ? (
                <h2 className="om-order-queue-title om-order-queue-title--plain" key="remaining-heading">
                  Đơn còn lại
                </h2>
              ) : (
                <div
                  key={order.id}
                  data-order-id={order.id}
                  className={`om-card-wrapper ${
                    highlightedOrderIds.includes(order.id)
                      ? "om-card-wrapper--highlight"
                      : ""
                  }`}
                >
                  <OrderCard
                    order={order}
                    onUpdateStatus={async (orderId, status) => {
                      if (
                        status === "confirmed" &&
                        isRemoteStaffPendingOrder(order)
                      ) {
                        return handleConfirmRemoteOrder(orderId);
                      }
                      return handleUpdateStatus(orderId, status);
                    }}
                    onRejectOrder={handleRejectOrder}
                    isRemoteStaffPending={isRemoteStaffPendingOrder(order)}
                    onViewOrder={() => {
                      const fullOrder = focusMode && activeOrders.find((entry) => entry.id === order.id);
                      setSelectedOrder(fullOrder ? { ...order, items: fullOrder.items } : order);
                    }}
                    onViewItem={(data) => setSelectedItem(data)}
                    isFocusMode={focusMode}
                    onQuickItemDone={handleUpdateItemStatus}
                    onMessageCustomer={(currentOrder) => {
                      const threadId = currentOrder?.clientMeta?.chatThreadId;
                      if (!threadId) {
                        return showNotification(
                          "Chưa có luồng chat cho đơn này",
                          "warning",
                        );
                      }
                      window.location.href = `/staff?tab=contacts&threadId=${threadId}`;
                    }}
                    timeThresholds={timeSettings}
                    timeColors={timeColors}
                    now={focusMode ? undefined : now}
                    isOverdue={isOverdue}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {showFutureOrders && !focusMode && (
          <FutureOrdersModal
            open
            restaurantId={selectedRestaurantId}
            onClose={() => setShowFutureOrders(false)}
            onViewOrder={(orderId) => {
              setShowFutureOrders(false);
              void openOrderDetailById(orderId);
            }}
          />
        )}

        {showNewOrderModal && (
          <NewOrderModal
            isOpen={showNewOrderModal}
            onClose={() => setShowNewOrderModal(false)}
            restaurantId={selectedRestaurantId}
            onSuccess={async () => {
              setShowNewOrderModal(false);
              await refetchOrders();
            }}
          />
        )}

        <RejectOrderDialog
          open={rejectDialog.open}
          orderLabel={
            rejectDialogOrder?.orderCode ||
            rejectDialogOrder?.tableCode ||
            rejectDialog.orderId
          }
          reason={rejectDialog.reason}
          error={rejectDialog.error}
          loading={rejectDialog.loading}
          onReasonChange={handleRejectReasonChange}
          onCancel={handleCloseRejectDialog}
          onConfirm={handleConfirmRejectOrder}
        />

        <OrderSettingsModal
          open={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          timeSettings={timeSettings}
          onSaveTimeSettings={setTimeSettings}
          chipSize={chipSize}
          onSaveChipSize={setChipSize}
          timeColors={timeColors}
          onSaveTimeColors={setTimeColors}
        />

        {selectedOrder && (
          <OrderModal
            order={selectedOrder}
            onClose={closeSelectedOrder}
            onUpdateItemStatus={handleUpdateItemStatus}
            onCreateTemporaryBill={handleCreateTemporaryBill}
            onReviewItemVoid={handleReviewItemVoid}
            onCancelItem={handleCancelItemImmediately}
            onRequestItemReturn={handleRequestItemReturn}
            onReviewItemReturn={handleReviewItemReturn}
          />
        )}

        {selectedItem && (
          <ItemModal
            item={selectedItem.item}
            onClose={() => setSelectedItem(null)}
          />
        )}

        {showHistory && (
          <HistoryModal
            restaurantId={selectedRestaurantId}
            customerId={historyCustomerContext.customerId}
            customerName={historyCustomerContext.customerName}
            onClose={closeHistory}
            onViewOrder={(order) => setSelectedOrder(order)}
          />
        )}
      </div>
    </div>
  );
};

export default OrderManagement;
