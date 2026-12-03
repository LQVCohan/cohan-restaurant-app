import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";
import TableOrderDraftLauncher from "./TableOrderDraftLauncher";

const { useQuery } = vi.hoisted(() => ({ useQuery: vi.fn() }));

vi.mock("@apollo/client", async (importOriginal) => ({
  ...(await importOriginal()),
  useQuery,
}));

it("keeps sold-out dishes visible but blocks selection before staff confirms access", () => {
  const dishes = [
    { name: "Cơm gà", status: "available", inventoryStatus: "IN_STOCK" },
    { name: "Phở bò", status: "out_of_stock", inventoryStatus: "IN_STOCK" },
    { name: "Bún cá", status: "available", inventoryStatus: "OUT_OF_STOCK" },
  ];

  useQuery.mockImplementation((document) => {
    switch (document.definitions[0].name.value) {
      case "TableOrderDraftContext":
        return {
          data: {
            publicActiveTableSessionOrders: {
              tableCode: "A01",
              canRequestOrderAccess: true,
              orderAccessConfirmed: false,
            },
          },
        };
      case "TableOrderDraftMenu":
        return {
          data: {
            menuItemsConnection: {
              edges: dishes.map((dish) => ({
                node: { ...dish, id: dish.name, basePrice: 50000 },
              })),
            },
          },
        };
      default:
        return {};
    }
  });

  render(
    <MemoryRouter initialEntries={["/table/64b000000000000000000001/64b000000000000000000002?token=table-token"]}>
      <MockedProvider>
        <TableOrderDraftLauncher />
      </MockedProvider>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: /Chọn món tại bàn/ }));

  expect(screen.getByRole("button", { name: /Chọn khối lượng.*Cơm gà/ })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Hết món: Phở bò" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Hết nguyên liệu: Bún cá" })).toBeDisabled();
});
