import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ApiError } from "../../lib/utils/api-error";
import { makeUser } from "../../lib/utils/test-utils";
import { useCurrentUser, useLogin } from "../../features/auth/hooks/auth-hooks";
import Login from "./Login";

vi.mock("../../features/auth/hooks/auth-hooks", () => ({
  useCurrentUser: vi.fn(),
  useLogin: vi.fn(),
}));

const renderLoginRoute = () => {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<div>Dashboard Home</div>} />
      </Routes>
    </MemoryRouter>,
  );
};

describe("Login page", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useLogin).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
      error: null,
    } as unknown as ReturnType<typeof useLogin>);
  });

  it("Should render loading spinner while checking current user", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as ReturnType<typeof useCurrentUser>);

    renderLoginRoute();

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByText("Welcome back")).not.toBeInTheDocument();
  });

  it("Should redirect to / when already authenticated", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: makeUser(),
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderLoginRoute();

    expect(screen.getByText("Dashboard Home")).toBeInTheDocument();
    expect(screen.queryByText("Welcome back")).not.toBeInTheDocument();
  });

  it("Should render tabs, header, LoginForm, and register link when unauthenticated", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new ApiError("Authentication required", 401),
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderLoginRoute();

    expect(
      screen.getByRole("navigation", { name: "Authentication tabs" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute(
      "href",
      "/register",
    );
    expect(
      screen.getByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByText(/New here\?/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register now." })).toHaveAttribute(
      "href",
      "/register",
    );
  });
});
