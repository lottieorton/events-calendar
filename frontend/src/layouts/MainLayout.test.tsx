import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import MainLayout from "./MainLayout";

vi.mock("../features/auth/components/UserMenu/UserMenu", () => ({
  default: () => <div data-testid="mock-user-menu">Mock UserMenu</div>,
}));

describe("MainLayout", () => {
  it("Should render Header with Logo, UserMenu, and Outlet child route", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<div>Dashboard Outlet Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "my time" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("mock-user-menu")).toBeInTheDocument();
    expect(screen.getByText("Dashboard Outlet Content")).toBeInTheDocument();
  });
});
