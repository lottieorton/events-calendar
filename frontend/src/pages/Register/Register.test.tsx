import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import Register from "./Register";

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

vi.mock("../../features/auth/components/RegisterForm/RegisterForm", () => ({
  default: () => <div data-testid="mock-register-form">Mock RegisterForm</div>,
}));

describe("Register page", () => {
  it("Should pass register props, RegisterForm, and login footer link to AuthLayout", () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("mock-auth-layout")).toHaveAttribute(
      "data-active-tab",
      "register",
    );
    expect(
      screen.getByRole("heading", { name: "Create your account" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Sign up to start organising your calendar"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("mock-register-form")).toBeInTheDocument();
    expect(screen.getByText(/Already have an account\?/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in here." })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
