import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { useState } from "react";
import OrderManagement, { RejectOrderDialog } from "./OrderManagement";
import { AuthContext } from "@/context/AuthContext";

const apolloState = vi.hoisted(() => ({ edges: [], loading: false, error: null, hasData: true }));
const loadOrdersMock = vi.hoisted(() => vi.fn(async () => ({})));
const printMock = vi.hoisted(() => vi.fn());
const fetchOrderByIdMock = vi.hoisted(() => vi.fn());
const showNotificationMock = vi.hoisted(() => vi.fn());

vi.mock("@apollo/client", () => ({
  gql: (strings) => strings.join(""),
  useQuery: (operation, options) => operation.includes("query OrdersByRestaurantNow") ? {
      refetch: loadOrdersMock,
      data: apolloState.hasData ? {
        ordersByRestaurantNow: {
          edges: apolloState.edges,
          pageInfo: { endCursor: null, hasNextPage: false },
        },
      } : undefined,
      loading: apolloState.loading,
      error: apolloState.error,
      variables: options.variables,
    } : {
      data: { myBrands: [] },
      loading: false,
      error: null,
      refetch: vi.fn(),
    },
  useMutation: (operation) => [operation.includes("mutation CreateTemporaryBillPrintJob")
    ? printMock
    : vi.fn(() => Promise.resolve({ data: {} }))],
}));

vi.mock("../../../hooks/useOrderManagement", () => ({
  default: () => ({
    updateItemStatus: vi.fn(),
    fetchOrderById: fetchOrderByIdMock,
    reviewOrderItemVoid: vi.fn(),
    requestOrderItemReturn: vi.fn(),
    reviewOrderItemReturn: vi.fn(),
  }),
}));

vi.mock("@/hooks/useNotification", () => ({
  useNotification: () => ({ showNotification: showNotificationMock }),
}));

vi.mock("@/hooks/useSocketOrder", () => ({
  default: vi.fn(),
}));

vi.mock("./components/OrderCard", () => ({
  default: ({ order, isOverdue, isRemoteStaffPending, onViewOrder }) => (
    <article>
      <span>{order.orderCode}</span>
      <button type="button" onClick={onViewOrder}>Mở đơn {order.orderCode}</button>
      {isOverdue && <span>Chờ lâu</span>}
      {isRemoteStaffPending && <span>Đơn từ xa</span>}
      {(order.items || []).map((item) => (
        <span key={item._id}>{item.name}</span>
      ))}
    </article>
  ),
}));
vi.mock("./components/OrderModal", () => ({
  default: ({ order, onCreateTemporaryBill }) => (
    <div>
      <span>Order modal</span>
      <span>{order.items?.map(({ name }) => name).join(", ")}</span>
      <button type="button" onClick={() => onCreateTemporaryBill(order)}>In tạm tính</button>
    </div>
  ),
}));
vi.mock("./components/ItemModal", () => ({
  default: () => <div>Item modal</div>,
}));
vi.mock("./components/HistoryModal", () => ({
  default: () => <div>History modal</div>,
}));
vi.mock("./components/NewOrderModal", () => ({
  default: () => <div>New order modal</div>,
}));
vi.mock("./components/OrderSettingsModal", () => ({
  default: () => <div>Order settings modal</div>,
}));
const mixedStationOrder = {
  cursor: "order-1",
  node: {
    id: "order-1",
    orderCode: "ORD-2026-0001",
    orderKind: "order_batch",
    orderPaymentStatus: "unpaid",
    tableCode: "B01",
    currentStatus: "confirmed",
    restaurantId: "restaurant-1",
    orderType: "dine_in",
    createdAt: "2026-07-07T10:00:00.000Z",
    payment: { status: "unpaid" },
    items: [
      {
        _id: "item-kitchen",
        dishId: "dish-kitchen",
        name: "Bún bò",
        unit: "portion",
        quantity: 1,
        status: "preparing",
        station: "kitchen",
      },
      {
        _id: "item-bar",
        dishId: "dish-bar",
        name: "Cà phê sữa",
        unit: "portion",
        quantity: 1,
        status: "pending",
        station: "bar",
      },
    ],
  },
};

const RejectDialogHarness = ({ onConfirm = vi.fn() }) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  return (
    <RejectOrderDialog
      open
      orderLabel="ORD-2026-0007"
      reason={reason}
      error={error}
      onReasonChange={(value) => {
        setReason(value);
        setError("");
      }}
      onCancel={vi.fn()}
      onConfirm={() => {
        if (!reason.trim()) {
          setError("Vui lòng nhập lý do từ chối đơn.");
          return;
        }
        onConfirm(reason.trim());
      }}
    />
  );
};

const renderOrderManagement = (restaurants = [{ id: "restaurant-1", name: "Cohan Test" }]) =>
  render(
    <AuthContext.Provider
      value={{
        restaurants,
        user: { id: "manager-1", role: { name: "Manager" } },
      }}
    >
      <OrderManagement />
    </AuthContext.Provider>,
  );

afterEach(() => {
  Object.assign(apolloState, { edges: [], loading: false, error: null, hasData: true });
  loadOrdersMock.mockClear();
  printMock.mockReset();
  fetchOrderByIdMock.mockReset();
  showNotificationMock.mockReset();
  document.body.style.overflow = "";
  window.history.replaceState(null, "", "/manager#orders");
});

describe("RejectOrderDialog", () => {
  it("shows validation when the reject reason is empty", () => {
    render(<RejectDialogHarness />);

    fireEvent.click(screen.getByRole("button", { name: /xác nhận từ chối/i }));

    expect(screen.getByText("Vui lòng nhập lý do từ chối đơn.")).toBeInTheDocument();
  });

  it("accepts a reject reason and calls confirm", () => {
    const onConfirm = vi.fn();
    render(<RejectDialogHarness onConfirm={onConfirm} />);

    fireEvent.change(screen.getByRole("textbox", { name: /lý do từ chối/i }), {
      target: { value: "Món đã hết" },
    });
    fireEvent.click(screen.getByRole("button", { name: /xác nhận từ chối/i }));

    expect(onConfirm).toHaveBeenCalledWith("Món đã hết");
  });
});

describe("OrderManagement list states and feedback", () => {
  it("distinguishes branch absence, loading and no matching orders", () => {
    const view = renderOrderManagement([]);
    expect(screen.getByText("Không có chi nhánh khả dụng")).toBeInTheDocument();
    view.unmount();

    Object.assign(apolloState, { loading: true, hasData: false });
    const loading = renderOrderManagement();
    expect(screen.getByText("Đang tải đơn hàng…")).toBeInTheDocument();
    expect(screen.queryByText("Chưa có đơn đang xử lý")).not.toBeInTheDocument();
    loading.unmount();

    Object.assign(apolloState, { loading: false, hasData: true });
    const empty = renderOrderManagement();
    expect(screen.getByText("Chưa có đơn đang xử lý")).toBeInTheDocument();
    empty.unmount();

    apolloState.edges = [mixedStationOrder];
    renderOrderManagement();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "không khớp" } });
    expect(screen.getByText("Không có đơn khớp bộ lọc")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Xem tất cả đơn" }));
    expect(screen.getByText("ORD-2026-0001")).toBeInTheDocument();
  });

  it("retains loaded rows during refresh and handles read failures without leaking server details", () => {
    Object.assign(apolloState, { edges: [mixedStationOrder], loading: true });
    const refreshing = renderOrderManagement();
    expect(screen.getByText("ORD-2026-0001")).toBeInTheDocument();
    expect(screen.getByText("Đang cập nhật…")).toBeInTheDocument();
    refreshing.unmount();

    Object.assign(apolloState, { loading: false, error: new Error("resolver details") });
    const failed = renderOrderManagement();
    expect(screen.getByRole("alert")).toHaveTextContent("Không tải được đơn hàng");
    expect(screen.queryByText("resolver details")).not.toBeInTheDocument();
    const calls = loadOrdersMock.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Thử tải lại" }));
    expect(loadOrdersMock).toHaveBeenCalledTimes(calls + 1);
    failed.unmount();

    apolloState.error = { graphQLErrors: [{ extensions: { code: "FORBIDDEN" } }] };
    renderOrderManagement();
    expect(screen.getByRole("alert")).toHaveTextContent("Bạn không có quyền");
    expect(screen.queryByRole("button", { name: "Thử tải lại" })).not.toBeInTheDocument();
  });

  it("uses the print payload result to report failure and success", async () => {
    apolloState.edges = [mixedStationOrder];
    printMock
      .mockResolvedValueOnce({ data: { createTemporaryBillPrintJob: { ok: false, message: "Chưa cấu hình máy in thu ngân." } } })
      .mockResolvedValueOnce({ data: { createTemporaryBillPrintJob: { ok: true } } });
    renderOrderManagement();
    fireEvent.click(screen.getByRole("button", { name: /^Mở đơn /i }));
    const print = screen.getByRole("button", { name: "In tạm tính" });

    fireEvent.click(print);
    await waitFor(() => expect(showNotificationMock).toHaveBeenCalledWith("Chưa cấu hình máy in thu ngân.", "error"));
    expect(showNotificationMock).toHaveBeenCalledTimes(1);

    fireEvent.click(print);
    await waitFor(() => expect(showNotificationMock).toHaveBeenLastCalledWith("Đã gửi lệnh in tạm tính", "success"));
  });
});

describe("OrderManagement kitchen display", () => {
  it("opens the exact historical order supplied by a customer deep-link", async () => {
    fetchOrderByIdMock.mockResolvedValue({
      success: true,
      data: {
        id: "historical-order-1",
        orderCode: "ORD-2026-0042",
        items: [],
      },
    });
    window.history.replaceState(
      null,
      "",
      "/manager?restaurantId=restaurant-1&orderId=historical-order-1#orders",
    );

    renderOrderManagement();

    await waitFor(() =>
      expect(fetchOrderByIdMock).toHaveBeenCalledWith("historical-order-1"),
    );
    expect(screen.getByText("Order modal")).toBeInTheDocument();
  });

  it("prioritizes filtered pending and overdue orders once, only outside kitchen mode", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-20T10:00:00Z"));
    try {
      const edge = (id, status, createdAt, extra = {}) => ({
        node: {
          ...mixedStationOrder.node,
          id,
          orderCode: id,
          currentStatus: status,
          createdAt: `2026-11-20T${createdAt}Z`,
          ...extra,
        },
      });
      apolloState.edges = [
        edge("OLD", "preparing", "09:40:00"),
        edge("REMOTE", "pending", "09:57:00", {
          orderType: "delivery",
          clientMeta: { source: "staff_remote" },
        }),
        edge("SOON", "confirmed", "09:50:05"),
        edge("PAID", "pending", "09:30:00", { orderPaymentStatus: "paid" }),
      ];
      const { container } = renderOrderManagement();
      const cardIds = () => Array.from(
        container.querySelectorAll("[data-order-id]"),
        (card) => card.dataset.orderId,
      );

      expect(screen.getByRole("heading", { name: "Cần xử lý 2 đơn" })).toBeInTheDocument();
      expect(cardIds()).toEqual(["OLD", "REMOTE", "SOON"]);
      expect(screen.getByText("Đơn từ xa")).toBeInTheDocument();
      expect(screen.getAllByText("Chờ lâu")).toHaveLength(1);

      act(() => vi.advanceTimersByTime(15_000));
      expect(screen.getByRole("heading", { name: "Cần xử lý 3 đơn" })).toBeInTheDocument();
      expect(cardIds()).toEqual(["OLD", "SOON", "REMOTE"]);
      expect(screen.getAllByText("Chờ lâu")).toHaveLength(2);

      fireEvent.click(screen.getByRole("button", { name: "Lọc thêm" }));
      fireEvent.change(screen.getByLabelText("Loại đơn"), { target: { value: "dine_in" } });
      expect(cardIds()).toEqual(["OLD", "SOON"]);
      fireEvent.click(screen.getByRole("button", { name: "Chế độ Bếp" }));
      expect(screen.queryByRole("heading", { name: /Cần xử lý/ })).not.toBeInTheDocument();
      expect(screen.queryByText("Chờ lâu")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps visible counts, priority and CSV scope in sync with the filters", () => {
    apolloState.edges = [
      mixedStationOrder,
      { node: { ...mixedStationOrder.node, id: "remote", orderCode: "REMOTE-02",
        currentStatus: "pending", orderType: "delivery", clientMeta: { source: "staff_remote" } } },
      { node: { ...mixedStationOrder.node, id: "paid", orderPaymentStatus: "paid" } },
      { node: { ...mixedStationOrder.node, id: "finished", currentStatus: "completed" } },
      { node: { ...mixedStationOrder.node, id: "other-branch", restaurantId: "restaurant-2" } },
    ];
    renderOrderManagement();

    fireEvent.click(screen.getByText("Tác vụ khác"));
    const counts = screen.getByRole("status");
    expect(counts).toHaveTextContent("2 đơn đang hiển thị");
    expect(counts).toHaveTextContent("Chờ xác nhận 1");
    expect(counts).toHaveTextContent("Đã xác nhận 1");

    fireEvent.change(screen.getByLabelText("Trạng thái đơn"), { target: { value: "remote_staff_pending" } });
    expect(counts).toHaveTextContent("1 đơn đang hiển thị");
    expect(screen.getByRole("button", { name: "1 đơn cần xử lý" })).toBeInTheDocument();
    expect(screen.getByText("REMOTE-02")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox", { name: "Tìm đơn hàng" }), { target: { value: "không tồn tại" } });
    expect(counts).toHaveTextContent("0 đơn đang hiển thị");
    expect(screen.getByRole("button", { name: "Xuất CSV" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: /đơn cần xử lý/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    expect(counts).toHaveTextContent("2 đơn đang hiển thị");
    expect(screen.getByRole("button", { name: "Xuất CSV" })).toBeEnabled();
    expect(screen.getByLabelText("Chi nhánh")).toHaveValue("restaurant-1");
  });

  it("keeps frequent actions visible and lets users reveal secondary actions and filters", () => {
    apolloState.edges = [mixedStationOrder];
    renderOrderManagement();
    const tools = screen.getByText("Tác vụ khác").closest("details");
    expect(tools).not.toHaveAttribute("open");
    expect(screen.getByRole("button", { name: "Đơn mới" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Chế độ Bếp" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Xóa bộ lọc" })).not.toBeInTheDocument();

    const more = screen.getByRole("button", { name: "Lọc thêm" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(more);
    fireEvent.change(screen.getByLabelText("Loại đơn"), { target: { value: "dine_in" } });
    fireEvent.click(more);
    expect(more).toHaveTextContent("Đang áp dụng");
    expect(screen.getByRole("button", { name: "Xóa bộ lọc" })).toBeVisible();

    fireEvent.click(screen.getByText("Tác vụ khác"));
    expect(tools).toHaveAttribute("open");
    fireEvent.click(screen.getByRole("button", { name: "Lịch sử" }));
    expect(screen.getByText("History modal")).toBeInTheDocument();
  });

  it("renders fullscreen kitchen display and locks body scroll when focus mode is enabled", () => {
    renderOrderManagement();

    fireEvent.click(screen.getByRole("button", { name: /chế độ bếp/i }));

    expect(screen.getByRole("heading", { name: /màn hình bếp/i })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("shows only items assigned to the selected preparation station", () => {
    apolloState.edges = [mixedStationOrder];
    renderOrderManagement();

    fireEvent.click(screen.getByRole("button", { name: /chế độ bếp/i }));

    expect(screen.getAllByText("Bún bò").length).toBeGreaterThan(0);
    expect(screen.queryByText("Cà phê sữa")).not.toBeInTheDocument();

    const barButton = screen.getByRole("button", {
      name: /quầy bar, 1 món cần xử lý/i,
    });
    fireEvent.click(barButton);

    expect(
      screen.getByRole("heading", { name: /màn hình quầy bar/i }),
    ).toBeInTheDocument();
    expect(barButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByText("Cà phê sữa").length).toBeGreaterThan(0);
    expect(screen.queryByText("Bún bò")).not.toBeInTheDocument();
  });

  it("filters focus mode status by visible item instead of whole order", () => {
    apolloState.edges = [mixedStationOrder];
    renderOrderManagement();

    fireEvent.click(screen.getByRole("button", { name: /chế độ bếp/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /tổng hợp, 2 món cần xử lý/i }),
    );
    fireEvent.change(screen.getByLabelText("Trạng thái món"), {
      target: { value: "preparing" },
    });

    expect(screen.getAllByText("Bún bò").length).toBeGreaterThan(0);
    expect(screen.queryByText("Cà phê sữa")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /quầy bar, 1 món cần xử lý/i }),
    );
    fireEvent.change(screen.getByLabelText("Trạng thái món"), {
      target: { value: "pending" },
    });

    expect(screen.getAllByText("Cà phê sữa").length).toBeGreaterThan(0);
    expect(screen.queryByText("Bún bò")).not.toBeInTheDocument();
  });

  it("keeps the kitchen queue independent and opens the full order from a station", () => {
    apolloState.edges = [mixedStationOrder];
    renderOrderManagement();

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "không khớp" } });
    fireEvent.change(screen.getByLabelText("Loại đơn"), { target: { value: "delivery" } });
    fireEvent.change(screen.getByLabelText("Trạng thái đơn"), { target: { value: "remote_staff_pending" } });
    fireEvent.click(screen.getByRole("button", { name: /chế độ bếp/i }));

    const exit = screen.getByRole("button", { name: "Thoát Bếp" });
    expect(exit).toHaveFocus();
    expect(screen.getByLabelText("Trạng thái món")).toHaveValue("");
    expect(screen.getAllByText("Bún bò").length).toBeGreaterThan(0);
    expect(screen.queryByText("Cà phê sữa")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Trạng thái món"), { target: { value: "preparing" } });
    fireEvent.click(exit);
    expect(screen.getByRole("button", { name: /chế độ bếp/i })).toHaveFocus();
    expect(screen.getByRole("searchbox")).toHaveValue("không khớp");
    expect(screen.getByLabelText("Loại đơn")).toHaveValue("delivery");
    expect(screen.getByLabelText("Trạng thái đơn")).toHaveValue("remote_staff_pending");

    fireEvent.click(screen.getByRole("button", { name: /chế độ bếp/i }));
    expect(screen.getByLabelText("Trạng thái món")).toHaveValue("preparing");
    fireEvent.click(screen.getByRole("button", { name: /^Mở đơn /i }));
    expect(screen.getByText("Bún bò, Cà phê sữa")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("heading", { name: /màn hình bếp/i })).toBeInTheDocument();
  });

  it("exits focus mode with Escape and restores body overflow", () => {
    renderOrderManagement();

    fireEvent.click(screen.getByRole("button", { name: /chế độ bếp/i }));
    fireEvent.keyDown(window, { key: "Escape" });

    expect(screen.queryByRole("heading", { name: /màn hình bếp/i })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
  });

  it("keeps the F shortcut for toggling kitchen focus mode", () => {
    renderOrderManagement();

    fireEvent.keyDown(window, { key: "f" });
    expect(screen.getByRole("heading", { name: /màn hình bếp/i })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.keyDown(window, { key: "F" });
    expect(screen.queryByRole("heading", { name: /màn hình bếp/i })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
  });

  it("restores body overflow when unmounting from focus mode", () => {
    document.body.style.overflow = "auto";
    const { unmount } = renderOrderManagement();

    fireEvent.click(screen.getByRole("button", { name: /chế độ bếp/i }));
    expect(document.body.style.overflow).toBe("hidden");

    unmount();
    expect(document.body.style.overflow).toBe("auto");
  });
});
