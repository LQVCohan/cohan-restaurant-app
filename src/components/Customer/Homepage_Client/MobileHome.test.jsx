import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import MobileHome from "./MobileHome";

vi.mock("./components/Categories", () => ({
  default: ({ onCategorySelect }) => (
    <button onClick={() => onCategorySelect({ name: "Phở & bún" })}>Chọn danh mục</button>
  ),
}));

vi.mock("./components/RestaurantGrid", () => ({
  default: () => <div data-testid="restaurant-grid" />,
}));

function LocationProbe() {
  const location = useLocation();
  return (
    <>
      <div data-testid="pathname">{location.pathname}</div>
      <div data-testid="query-string">{location.search}</div>
    </>
  );
}

describe("MobileHome search", () => {
  it("opens the shared search page instead of filtering only restaurants", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<MobileHome />} />
          <Route path="*" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByRole("textbox", { name: /tìm món/i }), {
      target: { value: "Cá nướng" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Tìm" }));

    expect(screen.getByTestId("pathname")).toHaveTextContent("/search");
    expect(
      new URLSearchParams(screen.getByTestId("query-string").textContent).get("q"),
    ).toBe("Cá nướng");
  });

  it("searches for the selected category without losing accents or ampersands", () => {
    render(<MemoryRouter><MobileHome /><LocationProbe /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Chọn danh mục" }));
    expect(screen.getByTestId("pathname")).toHaveTextContent("/search");
    expect(new URLSearchParams(screen.getByTestId("query-string").textContent).get("q"))
      .toBe("Phở & bún");
  });

  it("links directly to restaurant discovery", () => {
    render(<MemoryRouter><MobileHome /></MemoryRouter>);

    expect(screen.getByRole("link", { name: "Khám phá nhà hàng" }))
      .toHaveAttribute("href", "/restaurants");
  });
});
