import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import Login from "./Login";

vi.mock("../../layouts/AuthLayout", () => ({
  default: ({
    activeTab,
    title,
    subtitle,
    footer,
    children,
  }: {
    activeTab: "login" | "register";
    title: string;
    subtitle: string;
    footer: ReactNode;
    children: ReactNode;
  }) => (
    <div data-testid="mock-auth-layout" data-active-tab={activeTab}>
      <h1>{title}</h1>
      <p>{subtitle}</p>
      <div data-testid="layout-children">{children}</div>
      <div data-testid="layout-footer">{footer}</div>
    </div>
  ),
}));

vi.mock("../../features/auth/components/LoginForm/LoginForm", () => ({
  default: () => <div data-testid="mock-login-form">Mock LoginForm</div>,
}));

describe("Login page", () => {
  it("Should pass login props, LoginForm, and register footer link to AuthLayout", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("mock-auth-layout")).toHaveAttribute(
      "data-active-tab",
      "login",
    );
    expect(
      screen.getByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Log in to view and manage your calendar"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("mock-login-form")).toBeInTheDocument();
    expect(screen.getByText(/New here\?/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register now." })).toHaveAttribute(
      "href",
      "/register",
    );
  });
});
