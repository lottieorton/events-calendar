import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import AuthTabs from "./AuthTabs";

describe("AuthTabs", () => {
  it("Should mark Log in tab as active when activeTab is login", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <AuthTabs activeTab="login" />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("navigation", { name: "Authentication tabs" }),
    ).toBeInTheDocument();

    const loginLink = screen.getByRole("link", { name: "Log in" });
    const registerLink = screen.getByRole("link", { name: "Register" });

    expect(loginLink).toHaveAttribute("href", "/login");
    expect(loginLink).toHaveAttribute("aria-current", "page");
    expect(loginLink).toHaveClass("bg-white", "text-d-purple", "font-semibold");

    expect(registerLink).toHaveAttribute("href", "/register");
    expect(registerLink).not.toHaveAttribute("aria-current");
    expect(registerLink).toHaveClass("text-pale-purple");
  });

  it("Should mark Register tab as active when activeTab is register", () => {
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <AuthTabs activeTab="register" />
      </MemoryRouter>,
    );

    const loginLink = screen.getByRole("link", { name: "Log in" });
    const registerLink = screen.getByRole("link", { name: "Register" });

    expect(registerLink).toHaveAttribute("aria-current", "page");
    expect(registerLink).toHaveClass(
      "bg-white",
      "text-d-purple",
      "font-semibold",
    );

    expect(loginLink).not.toHaveAttribute("aria-current");
    expect(loginLink).toHaveClass("text-pale-purple");
  });

  it("Should navigate to the Register route when clicking the Register link", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<AuthTabs activeTab="login" />} />
          <Route path="/register" element={<div>Register Route</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("link", { name: "Register" }));

    expect(screen.getByText("Register Route")).toBeInTheDocument();
  });
});
