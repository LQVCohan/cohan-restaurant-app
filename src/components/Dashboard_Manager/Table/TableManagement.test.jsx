import React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { ApolloLink, Observable } from "@apollo/client";
import { MockedProvider } from "@apollo/client/testing";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "@/context/AuthContext";
import TableManagement from "./TableManagement.jsx";

const tableManagementState = vi.hoisted(() => ({
  restaurantId: null,
  tables: [],
  tablesByRestaurant: null,
  tablesLoading: false,
  tablesError: null,
  createTable: vi.fn(),
  refetchTables: vi.fn(),
}));

const floorManagementState = vi.hoisted(() => ({
  restaurantId: null,
  floors: [],
  floorsLoading: false,
  floorsError: null,
  setActiveLevel: vi.fn(),
  getIdFromLevel: vi.fn(),
  getLevelFromId: vi.fn((floorId) => (floorId === "floor-1" ? 1 : 2)),
  createFloor: vi.fn(),
}));

const tableActionsModalState = vi.hoisted(() => ({
  renderCount: 0,
  lastTable: null,
}));

vi.mock("@/hooks/useTableManagement", () => ({
  default: ({ restaurantId }) => {
    tableManagementState.restaurantId = restaurantId;
    return {
      tables: tableManagementState.tablesByRestaurant?.[restaurantId] ?? tableManagementState.tables,
      tablesLoading: tableManagementState.tablesLoading,
      tablesError: tableManagementState.tablesError,
      setTableStatus: vi.fn(),
      createTable: tableManagementState.createTable,
      updateTable: vi.fn(),
      refetchTables: tableManagementState.refetchTables,
      moveTable: vi.fn(),
      deleteTable: vi.fn(),
      fetchTableByCode: vi.fn(),
      swapTableCodes: vi.fn(),
      mergeTables: vi.fn(),
      splitTables: vi.fn(),
    };
  },
}));

vi.mock("@/hooks/useFloorManagement", () => ({
  default: ({ restaurantId }) => {
    floorManagementState.restaurantId = restaurantId;
    return {
      floors: floorManagementState.floors,
      floorsLoading: floorManagementState.floorsLoading,
      floorsError: floorManagementState.floorsError,
      setActiveLevel: floorManagementState.setActiveLevel,
      getIdFromLevel: floorManagementState.getIdFromLevel,
      getLevelFromId: floorManagementState.getLevelFromId,
      createFloor: floorManagementState.createFloor,
    };
  },
}));

vi.mock("@/hooks/useRestaurant", () => ({
  useRestaurant: () => ({
    restaurant: {
      id: "restaurant-1",
      vrTourUrl: "",
      address: { lat: 10.7769, lng: 106.7009 },
    },
    updateRestaurant: vi.fn(),
    refetch: vi.fn(),
  }),
}));

vi.mock("../../../hooks/useNotification", () => ({
  useNotification: () => ({ showNotification: vi.fn() }),
}));

vi.mock("@/hooks/useModalDraft", () => ({
  default: () => ({
    didRestore: false,
    clearDraft: vi.fn(),
    requestCloseWithDraft: (close) => close(),
  }),
}));

vi.mock("@/utils/vrStorage", () => ({
  loadTableVrImage: () => "",
}));

vi.mock("./TableActionsLiteModal", () => ({
  default: ({ table }) => {
    tableActionsModalState.renderCount += 1;
    tableActionsModalState.lastTable = table;
    return <div data-testid="table-actions-lite-modal">Chi tiết {table?.code}</div>;
  },
}));

const RenderLocation = () => {
  const { pathname, search, hash } = useLocation();
  return <output data-testid="location">{pathname + search + hash}</output>;
};

const renderTableManagement = ({ canViewOrders, orderLookup, onOpenTableSettings } = {}) => {
  const link = orderLookup && new ApolloLink((operation) => new Observable((observer) => {
    observer.next(orderLookup(operation));
    observer.complete();
  }));

  const renderTree = () => (
    <MemoryRouter initialEntries={["/manager#tables"]}>
      <AuthContext.Provider
        value={{
          restaurants: [
            { id: "restaurant-1", name: "Cơ sở trung tâm" },
            { id: "restaurant-2", name: "Cơ sở quận 2" },
          ],
        }}
      >
        {link ? (
          <MockedProvider link={link}>
            <>
              <TableManagement canViewOrders={canViewOrders} onOpenTableSettings={onOpenTableSettings} />
              <RenderLocation />
            </>
          </MockedProvider>
        ) : <TableManagement canViewOrders={canViewOrders} onOpenTableSettings={onOpenTableSettings} />}
      </AuthContext.Provider>
    </MemoryRouter>
  );

  const view = render(renderTree());
  return {
    ...view,
    rerenderTableManagement: () => view.rerender(renderTree()),
  };
};

const setDefaultData = () => {
  floorManagementState.floors = [
    { id: "floor-1", name: "Tầng 1", level: 1 },
    { id: "floor-2", name: "Sân thượng", level: 2 },
  ];
  tableManagementState.tables = [
    {
      id: "table-id-raw-1",
      code: "A1",
      capacity: 4,
      status: "available",
      floorId: "floor-1",
      type: "standard",
      deposit: 0,
      position: { x: 50, y: 50 },
    },
    {
      id: "table-id-raw-2",
      code: "VIP-02",
      capacity: 6,
      status: "occupied",
      floorId: "floor-2",
      type: "vip",
      deposit: 200000,
      vrUrl: "/vr/table/table-id-raw-2",
      position: { x: 130, y: 50 },
    },
  ];
};

beforeEach(() => {
  localStorage.clear();
  tableActionsModalState.renderCount = 0;
  tableActionsModalState.lastTable = null;
  tableManagementState.restaurantId = null;
  tableManagementState.tablesByRestaurant = null;
  tableManagementState.tablesLoading = false;
  tableManagementState.tablesError = null;
  tableManagementState.createTable.mockReset();
  tableManagementState.createTable.mockResolvedValue({ id: "table-new" });
  tableManagementState.refetchTables.mockReset();
  tableManagementState.refetchTables.mockResolvedValue({ data: { tables: [] } });
  floorManagementState.restaurantId = null;
  floorManagementState.floorsLoading = false;
  floorManagementState.floorsError = null;
  floorManagementState.setActiveLevel.mockClear();
  floorManagementState.getIdFromLevel.mockClear();
  floorManagementState.getLevelFromId.mockClear();
  floorManagementState.createFloor.mockReset();
  setDefaultData();
});

afterEach(() => vi.useRealTimers());

describe("TableManagement operations UI", () => {
  it("hides the active order shortcut without permission", () => {
    renderTableManagement();
    expect(screen.queryByRole("button", { name: /Xem đơn đang phục vụ/ })).not.toBeInTheDocument();
  });

  it("looks up active orders for the selected restaurant and table and opens a single result", async () => {
    localStorage.setItem("manager.selectedRestaurantId", "restaurant-2");
    const orderLookup = vi.fn(() => ({ data: { activeTableSessionOrders: {
      __typename: "ActiveTableSessionOrdersResult",
      orders: [{ __typename: "Order", id: "batch-1", orderCode: "ORD-1", tableCode: "VIP-02", createdAt: "2026-12-02T05:00:00Z", note: null }],
    } } }));
    renderTableManagement({ canViewOrders: true, orderLookup });

    expect(orderLookup).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: /Xem đơn đang phục vụ của bàn A1$/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Xem đơn đang phục vụ của bàn VIP-02" }));

    await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(
      "/manager?restaurantId=restaurant-2&orderId=batch-1#orders",
    ));
    expect(orderLookup).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      operationName: "ManagerActiveTableOrders",
      variables: { restaurantId: "restaurant-2", tableId: "table-id-raw-2" },
    }));
  });

  it("lets managers select the exact order when multiple orders are active", async () => {
    tableManagementState.tables[1].status = "payment_pending";
    const orderLookup = () => ({ data: { activeTableSessionOrders: {
      __typename: "ActiveTableSessionOrdersResult",
      orders: [
        { __typename: "Order", id: "batch-1", orderCode: "ORD-1", tableCode: "VIP-02", createdAt: "2026-12-02T05:00:00Z", note: null },
        { __typename: "Order", id: "batch-2", orderCode: "ORD-2", tableCode: "VIP-02", createdAt: "2026-12-02T05:30:00Z", note: "Nhóm sinh nhật" },
      ],
    } } });
    renderTableManagement({ canViewOrders: true, orderLookup });
    fireEvent.click(screen.getByRole("button", { name: "Xem đơn đang phục vụ của bàn VIP-02" }));

    const order = await screen.findByRole("link", { name: /ORD-2/ });
    expect(screen.getAllByRole("link", { name: /ORD-/ })).toHaveLength(2);
    expect(order).toHaveTextContent("Nhóm sinh nhật");
    expect(order.querySelector("time")).toHaveAttribute("datetime", "2026-12-02T05:30:00Z");
    expect(screen.getByText("Chi nhánh Cơ sở trung tâm")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/manager#tables");
    fireEvent.click(order);
    expect(screen.getByTestId("location")).toHaveTextContent("/manager?restaurantId=restaurant-1&orderId=batch-2#orders");
  });

  it("keeps the table page open when the active order lookup is empty", async () => {
    const orderLookup = () => ({ data: { activeTableSessionOrders: {
      __typename: "ActiveTableSessionOrdersResult", orders: [],
    } } });
    renderTableManagement({ canViewOrders: true, orderLookup });
    fireEvent.click(screen.getByRole("button", { name: "Xem đơn đang phục vụ của bàn VIP-02" }));

    expect(await screen.findByText("Bàn này hiện không có đơn đang phục vụ.")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/manager#tables");
  });

  it("prioritizes arrivals and cleaning within the selected floor, independently of table search", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T11:30:00Z"));
    const [first, second] = tableManagementState.tables;
    const row = (code, changes) => ({ ...first, id: code, code, ...changes });
    tableManagementState.tables = [
      row("A1", { nextReservationAt: "2026-12-01T12:01:00Z" }),
      row("A2", { nextReservationAt: "2026-12-01T11:54:00Z" }),
      row("A3", { status: "cleaning" }),
      row("A4", { status: "cleaning", nextReservationAt: "2026-12-01T11:40:00Z" }),
      row("A5", { nextReservationAt: "2026-12-01T11:20:00Z", reservationGraceEndsAt: "2026-12-01T11:35:00Z" }),
      row("A6", { nextReservationAt: "2026-12-01T11:10:00Z", reservationGraceEndsAt: "2026-12-01T11:25:00Z", reservationPhase: "waiting" }),
      { ...second, status: "cleaning" },
    ];
    renderTableManagement();

    const getQueue = () => within(screen.getByRole("region", { name: "Ưu tiên xử lý" }));
    const queue = getQueue();
    const rowCodes = () => getQueue().getAllByRole("listitem").map((item) => item.querySelector("strong").textContent);
    expect(rowCodes()).toEqual(["A5", "A4", "A3", "VIP-02"]);
    expect(queue.getByRole("button", { name: /A5.*Đã đến giờ hẹn.*Giữ đến/ }).querySelectorAll("time")).toHaveLength(2);
    expect(queue.getByRole("button", { name: /A4.*Cần dọn.*Hẹn/ })).toBeInTheDocument();

    fireEvent.click(queue.getByRole("button", { name: "Xem tất cả 5 bàn" }));
    expect(rowCodes()).toEqual(["A5", "A4", "A3", "VIP-02", "A2"]);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "VIP-02" } });
    expect(rowCodes()).toEqual(["A5", "A4", "A3", "VIP-02", "A2"]);

    fireEvent.change(screen.getByLabelText("Tầng", { exact: true }), { target: { value: "floor-2" } });
    expect(rowCodes()).toEqual(["VIP-02"]);
    fireEvent.click(getQueue().getByRole("button", { name: /VIP-02.*Cần dọn/ }));
    expect(tableActionsModalState.lastTable.id).toBe(second.id);
  });

  it("updates the queue as a reservation enters the window, arrives and passes its grace period", () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    vi.setSystemTime(new Date("2026-12-01T11:29:45Z"));
    tableManagementState.tables[0] = {
      ...tableManagementState.tables[0],
      nextReservationAt: "2026-12-01T12:00:00Z",
      reservationGraceEndsAt: "2026-12-01T12:15:00Z",
      reservationPhase: "upcoming",
    };
    renderTableManagement();
    expect(screen.queryByRole("region", { name: "Ưu tiên xử lý" })).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(15_000));
    expect(screen.getByRole("button", { name: /A1.*Sắp đến giờ đặt/ })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(30 * 60_000));
    expect(screen.getByRole("button", { name: /A1.*Đã đến giờ hẹn/ })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(15 * 60_000 + 15_000));
    expect(screen.queryByRole("region", { name: "Ưu tiên xử lý" })).not.toBeInTheDocument();
  });

  it("shows independent service and booking status at saved floor positions", () => {
    const arrival = "2026-12-01T11:30:00.000Z";
    const [first, second] = tableManagementState.tables;
    tableManagementState.tables = [
      { ...first, status: "occupied", reservationPhase: "upcoming", nextReservationAt: arrival },
      second,
      { ...first, id: "table-clean", code: "A2", status: "cleaning", position: { x: 130, y: 50 } },
      { ...first, id: "table-reserved", code: "A3", status: "reserved", position: { x: 210, y: 50 }, reservationPhase: "waiting", nextReservationAt: arrival },
      { ...first, id: "table-unplaced", code: "A4", position: null },
    ];
    renderTableManagement();
    fireEvent.click(screen.getByRole("button", { name: "Sơ đồ", exact: true }));

    const map = screen.getByRole("region", { name: "Vị trí bàn Tầng 1" });
    const serving = within(map).getByRole("button", { name: /A1 Đang phục vụ Có lịch đặt/ });
    expect(serving.querySelector("time")).toHaveAttribute("datetime", arrival);
    expect(within(map).getByRole("button", { name: /A2 Cần dọn/ })).toBeInTheDocument();
    expect(within(map).getByRole("button", { name: /A3 Đã đặt Chờ khách đặt/ })).toBeInTheDocument();
    expect(within(map).queryByRole("button", { name: /VIP-02|A4/ })).not.toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Bàn không hiện trên sơ đồ" })).getByRole("button", { name: /A4 Trống/ })).toBeInTheDocument();

    fireEvent.click(serving);
    expect(screen.getByTestId("table-actions-lite-modal")).toHaveTextContent("Chi tiết A1");
    expect(tableActionsModalState.lastTable.id).toBe(first.id);
  });

  it("keeps table search available while the setup actions start collapsed", async () => {
    const onOpenTableSettings = vi.fn();
    renderTableManagement({ canViewOrders: true, onOpenTableSettings });

    expect(screen.getByRole("heading", { name: "Quản lý bàn" })).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toBeVisible();
    expect(screen.getByRole("button", { name: "Xem đơn đang phục vụ của bàn VIP-02" })).toBeInTheDocument();
    const setup = screen.getByText("Thiết lập bàn").closest("details");
    expect(setup).not.toHaveAttribute("open");
    fireEvent.click(screen.getByText("Thiết lập bàn"));
    expect(setup).toHaveAttribute("open");
    fireEvent.click(within(setup).getByRole("button", { name: "Loại bàn & không gian" }));
    expect(onOpenTableSettings).toHaveBeenCalledOnce();
  });

  it("opens the order from the selected branch when two tables share a code", async () => {
    const table = tableManagementState.tables[1];
    tableManagementState.tablesByRestaurant = {
      "restaurant-1": [{ ...table, id: "branch-one-table" }],
      "restaurant-2": [{ ...table, id: "branch-two-table" }],
    };
    const orderLookup = vi.fn(() => ({ data: { activeTableSessionOrders: {
      __typename: "ActiveTableSessionOrdersResult",
      orders: [{
        __typename: "Order", id: "branch-two-order", orderCode: "ORD-2", tableCode: "VIP-02",
        createdAt: "2026-12-02T05:30:00Z", note: null,
      }],
    } } }));
    renderTableManagement({ canViewOrders: true, orderLookup });

    fireEvent.change(screen.getByLabelText("Tầng", { exact: true }), { target: { value: "floor-2" } });
    fireEvent.change(screen.getByRole("combobox", { name: "Chọn chi nhánh" }), { target: { value: "restaurant-2" } });
    expect(screen.getByLabelText("Tầng", { exact: true })).toHaveValue("all");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "VIP-02" } });
    fireEvent.click(screen.getByRole("button", { name: "Xem đơn đang phục vụ của bàn VIP-02" }));

    await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(
      "/manager?restaurantId=restaurant-2&orderId=branch-two-order#orders",
    ));
    expect(orderLookup).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      variables: { restaurantId: "restaurant-2", tableId: "branch-two-table" },
    }));
  });

  it("passes the shared manager branch to table and floor queries", async () => {
    await renderTableManagement();

    await waitFor(() => {
      expect(tableManagementState.restaurantId).toBe("restaurant-1");
      expect(floorManagementState.restaurantId).toBe("restaurant-1");
    });

    window.dispatchEvent(
      new CustomEvent("manager:scope-selection", {
        detail: {
          key: "manager.selectedRestaurantId",
          value: "restaurant-2",
        },
      }),
    );

    await waitFor(() => {
      expect(tableManagementState.restaurantId).toBe("restaurant-2");
      expect(floorManagementState.restaurantId).toBe("restaurant-2");
    });
  });

  it("renders table codes instead of exposing raw ids", async () => {
    await renderTableManagement();

    expect(screen.getByText("A1")).toBeInTheDocument();
    expect(screen.getByText("VIP-02")).toBeInTheDocument();
    expect(screen.queryByText("table-id-raw-1")).not.toBeInTheDocument();
  });

  it("shows the filtered empty state and reset action when search has no matches", async () => {
    await renderTableManagement();

    fireEvent.change(screen.getByLabelText("Tìm bàn theo mã hoặc số bàn"), {
      target: { value: "ZZZ" },
    });

    expect(
      screen.getByText("Không có bàn phù hợp với bộ lọc hiện tại."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Xóa lọc" })).toBeInTheDocument();
  });

  it("opens the detail modal from the normal detail action", async () => {
    await renderTableManagement();

    const tableCard = screen.getByText("A1").closest("article");
    fireEvent.click(
      within(tableCard).getByRole("button", {
        name: /Mở cấu hình bàn A1/i,
      }),
    );

    expect(screen.getByTestId("table-actions-lite-modal")).toBeInTheDocument();
    expect(tableActionsModalState.lastTable?.code).toBe("A1");
  });

  it("opens table details to add a panorama when the table has no 360 content", async () => {
    await renderTableManagement();

    const tableCard = screen.getByText("A1").closest("article");
    const panoramaButton = within(tableCard).getByRole("button", {
      name: /Thêm ảnh 360 cho bàn A1/i,
    });
    expect(panoramaButton).toHaveTextContent("Thêm ảnh 360°");
    fireEvent.click(panoramaButton);

    expect(screen.getByTestId("table-actions-lite-modal")).toBeInTheDocument();
    expect(tableActionsModalState.lastTable?.code).toBe("A1");
  });

  it("keeps the open detail modal synchronized after table data refetches", async () => {
    const { rerenderTableManagement } = await renderTableManagement();

    const tableCard = screen.getByText("A1").closest("article");
    fireEvent.click(
      within(tableCard).getByRole("button", { name: /Mở cấu hình bàn A1/i }),
    );

    tableManagementState.tables = tableManagementState.tables.map((item) =>
      item.code === "A1" ? { ...item, joinGroupId: "group-1" } : item,
    );
    rerenderTableManagement();

    expect(tableActionsModalState.lastTable?.joinGroupId).toBe("group-1");
  });

  it("removes all table 3D and AR entry points", async () => {
    await renderTableManagement();

    expect(screen.queryByText("Mô phỏng 3D")).not.toBeInTheDocument();
    expect(screen.queryByText("3D / AR")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Mở 3D và AR/i }),
    ).not.toBeInTheDocument();
  });

  it("creates a table with operational fields only", async () => {
    await renderTableManagement();

    fireEvent.click(screen.getByText("Thiết lập bàn"));
    fireEvent.click(screen.getByRole("button", { name: "Thêm bàn", exact: true }));
    const addTableDialog = screen.getByRole("dialog");
    expect(within(addTableDialog).getByText("Thêm bàn")).toBeInTheDocument();
    expect(
      screen.getByText("Thêm ảnh không gian sau khi tạo bàn"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/mô phỏng 3D/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Số bàn *"), {
      target: { value: "A2" },
    });
    fireEvent.change(screen.getByLabelText("Tầng *"), {
      target: { value: "floor-1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Tạo bàn" }));

    await waitFor(() => {
      expect(tableManagementState.createTable).toHaveBeenCalledWith(
        expect.objectContaining({
          restaurantId: "restaurant-1",
          code: "A2",
          capacity: 4,
          floorId: "floor-1",
          type: "standard",
          status: "available",
          position: expect.objectContaining({ x: expect.any(Number), y: expect.any(Number) }),
        }),
      );
    });
    expect(tableManagementState.createTable.mock.calls[0][0]).not.toHaveProperty(
      "visualConfig",
    );
  });

  it("disables POS-managed quick actions with the guard reason", async () => {
    await renderTableManagement();

    const occupiedCard = screen.getByText("VIP-02").closest("article");
    const paymentAction = within(occupiedCard).getByRole("button", {
      name: "T.Toán",
    });

    expect(paymentAction).toBeDisabled();
    expect(paymentAction).toHaveAttribute(
      "title",
      "Vui lòng thao tác tại POS để đồng bộ order và phiên bàn.",
    );
  });
});
