import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useCurrentUser } from "../features/auth/hooks/auth-hooks";
import { ApiError } from "../lib/utils/api-error";
import { makeUser } from "../lib/utils/test-utils";
import AuthLayout from "./AuthLayout";

vi.mock("../features/auth/hooks/auth-hooks", () => ({
  useCurrentUser: vi.fn(),
}));

interface RenderOptions {
  activeTab?: "login" | "register";
  initialEntry?: string;
}

const renderAuthLayout = ({
  activeTab = "login",
  initialEntry = "/login",
}: RenderOptions = {}) => {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path={initialEntry}
          element={
            <AuthLayout
              activeTab={activeTab}
              title="Test Heading"
              subtitle="Test subtitle copy"
              footer={<span>Test footer content</span>}
            >
              <div>Form Child Content</div>
            </AuthLayout>
          }
        />
        <Route path="/" element={<div>Dashboard Home</div>} />
      </Routes>
    </MemoryRouter>,
  );
};

describe("AuthLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Should render loading spinner while checking current user", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderAuthLayout();

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Loading")).toBeInTheDocument();
    expect(screen.queryByText("Test Heading")).not.toBeInTheDocument();
    expect(screen.queryByText("Form Child Content")).not.toBeInTheDocument();
    expect(screen.queryByText("Dashboard Home")).not.toBeInTheDocument();
  });

  it("Should redirect to / when already authenticated", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: makeUser(),
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderAuthLayout();

    expect(screen.getByText("Dashboard Home")).toBeInTheDocument();
    expect(screen.queryByText("Test Heading")).not.toBeInTheDocument();
    expect(screen.queryByText("Form Child Content")).not.toBeInTheDocument();
  });

  it("Should render Logo, AuthTabs, heading, subtitle, children, and footer when unauthenticated (401)", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new ApiError("Authentication required", 401),
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderAuthLayout({ activeTab: "login", initialEntry: "/login" });

    expect(
      screen.getByRole("heading", { name: "my time" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Authentication tabs" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Register" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(
      screen.getByRole("heading", { name: "Test Heading" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Test subtitle copy")).toBeInTheDocument();
    expect(screen.getByText("Form Child Content")).toBeInTheDocument();
    expect(screen.getByText("Test footer content")).toBeInTheDocument();
  });

  it("Should render layout with register tab active when activeTab is register and no user data is present", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderAuthLayout({ activeTab: "register", initialEntry: "/register" });

    expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Log in" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByText("Form Child Content")).toBeInTheDocument();
  });
});
