import React from "react";
import { MockedProvider } from "@apollo/client/testing";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../../context/AuthContext";
import MenuItemCard from "./MenuItemCard";

vi.mock("../../../../common/LocalImageView", () => ({
  default: ({ alt }) => <img alt={alt} src="/mock-dish.jpg" />,
}));

vi.mock("../AuditLogModal/AuditLogModal", () => ({
  default: () => null,
}));

const managerUser = {
  roleName: "manager",
  permissions: ["menu.write", "menu.read"],
};

const renderCard = ({ item: itemOverrides, ...props } = {}) => {
  const item = {
    id: "raw-id-123",
    name: "Bún bò Huế",
    categoryId: "cat-raw-456",
    categoryName: "Món nước",
    status: "available",
    inventoryStatus: "IN_STOCK",
    maxAvailable: 12,
    prepStation: "kitchen",
    basePrice: 65000,
    thumbImage: "/bun-bo.jpg",
    servingVariants: [{ key: "regular", name: "Tô thường", price: 65000 }],
    ...itemOverrides,
  };

  return render(
    <MockedProvider>
      <AuthContext.Provider value={{ user: managerUser }}>
        <MenuItemCard item={item} canUpdateItem {...props} />
      </AuthContext.Provider>
    </MockedProvider>,
  );
};

describe("MenuItemCard", () => {
  it("renders scannable dish details and remaining servings without exposing raw ids", () => {
    renderCard();

    expect(screen.getByRole("heading", { name: "Bún bò Huế" })).toBeInTheDocument();
    expect(screen.getByText("Món nước")).toBeInTheDocument();
    expect(screen.getAllByText(/65.000/).length).toBeGreaterThan(0);
    expect(screen.getByText("Sẵn sàng")).toBeInTheDocument();
    expect(screen.getByText("Còn 12 suất")).toBeInTheDocument();
    expect(screen.queryByText("cat-raw-456")).not.toBeInTheDocument();
    expect(screen.queryByText("raw-id-123")).not.toBeInTheDocument();
  });

  it("renders compact mode as one reduced row without photo or full-card details", () => {
    const { container } = renderCard({
      viewMode: "list",
      onEdit: vi.fn(),
      onDelete: vi.fn(),
      onStatusChange: vi.fn(),
    });

    expect(container.querySelector(".menu-item-card")).toHaveClass(
      "menu-item-card--compact",
    );
    expect(screen.getByRole("heading", { name: "Bún bò Huế" })).toBeInTheDocument();
    expect(screen.getByText("Còn 12 suất")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Khu chế biến của món/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Chỉnh sửa món ăn" })).toBeInTheDocument();
    expect(screen.queryByAltText("Ảnh món Bún bò Huế")).not.toBeInTheDocument();
    expect(screen.queryByText("Món nước")).not.toBeInTheDocument();
    expect(screen.queryByText("Tô thường")).not.toBeInTheDocument();
  });

  it("renders zero remaining servings when ingredient stock is exhausted", () => {
    renderCard({
      item: {
        inventoryStatus: "OUT_OF_STOCK",
        maxAvailable: 0,
        stockWarnings: ["Không đủ nguyên liệu"],
      },
    });

    expect(screen.getByText("Còn 0 suất")).toBeInTheDocument();
  });

  it("reports sold out in one action while a dish is selling", () => {
    const onStatusChange = vi.fn();
    renderCard({ onStatusChange });
    fireEvent.click(screen.getByRole("button", { name: "Báo hết món: Bún bò Huế" }));
    expect(onStatusChange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ id: "raw-id-123", status: "available" }),
      "out_of_stock",
    );
  });

  it("resumes a manually sold-out dish from the compact card", () => {
    const onStatusChange = vi.fn();
    renderCard({ item: { status: "out_of_stock" }, viewMode: "list", onStatusChange });
    fireEvent.click(screen.getByRole("button", { name: "Mở bán lại: Bún bò Huế" }));
    expect(onStatusChange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ id: "raw-id-123", status: "out_of_stock" }),
      "available",
    );
  });

  it("keeps a blocked dish routed to inventory rather than offering quick reopen", () => {
    const onStatusChange = vi.fn();
    const onOpenInventoryIssue = vi.fn();
    renderCard({
      item: { status: "out_of_stock", inventoryStatus: "OUT_OF_STOCK" },
      viewMode: "list",
      onStatusChange,
      onOpenInventoryIssue,
    });
    expect(screen.queryByRole("button", { name: /Mở bán lại/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra tồn kho: Bún bò Huế" }));
    expect(onOpenInventoryIssue).toHaveBeenCalledOnce();
    expect(onStatusChange).not.toHaveBeenCalled();
  });

  it("only offers the quick action with write permission and disables it while saving", () => {
    const onStatusChange = vi.fn();
    const readonly = renderCard({ canUpdateItem: false, onStatusChange });
    expect(screen.queryByRole("button", { name: /Báo hết món/ })).not.toBeInTheDocument();
    readonly.unmount();

    renderCard({ updatingStatus: true, onStatusChange });
    expect(screen.getByRole("button", { name: /Báo hết món/ })).toBeDisabled();
  });

  it("calls status handler from the quick status menu", () => {
    const onStatusChange = vi.fn();
    const { container } = renderCard({ onStatusChange });

    fireEvent.click(screen.getByRole("button", { name: "Mở menu trạng thái món" }));
    expect(container.querySelector(".menu-item-card")).toHaveClass(
      "is-status-menu-open",
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Tạm dừng" }));

    expect(onStatusChange).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Bún bò Huế" }),
      "unavailable",
    );
  });
});
