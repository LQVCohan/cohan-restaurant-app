import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TableManagementSettingsEntry from "./TableManagementSettingsEntry";

vi.mock("./TableManagement", () => ({
  default: ({ onOpenTableSettings }) => (
    <main>
      {onOpenTableSettings && (
        <button type="button" onClick={onOpenTableSettings}>Loại bàn &amp; không gian</button>
      )}
      Trang quản lý bàn
    </main>
  ),
}));

vi.mock("./TableReservationTimingOverlay", () => ({
  default: () => null,
}));

describe("TableManagementSettingsEntry", () => {
  it("forwards the authorized settings action to the table page", () => {
    const onOpenTableSettings = vi.fn();

    render(
      <TableManagementSettingsEntry onOpenTableSettings={onOpenTableSettings} />,
    );

    expect(screen.getByText("Trang quản lý bàn")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Loại bàn & không gian" }),
    );
    expect(onOpenTableSettings).toHaveBeenCalledTimes(1);
  });

  it("hides the settings action when no opener is provided", () => {
    render(<TableManagementSettingsEntry />);

    expect(
      screen.queryByRole("button", { name: "Loại bàn & không gian" }),
    ).not.toBeInTheDocument();
  });
});
