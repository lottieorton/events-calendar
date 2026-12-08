import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ApiError } from "../../../../lib/utils/api-error";
import { makeUser } from "../../../../lib/utils/test-utils";
import { useCurrentUser } from "../../hooks/auth-hooks";
import ProtectedRoute from "./ProtectedRoute";

vi.mock("../../hooks/auth-hooks", () => ({
  useCurrentUser: vi.fn(),
}));

const renderProtectedRoutes = (initialEntry = "/") => {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<div>Protected Dashboard</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
};

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Should render loading spinner while checking auth state", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as ReturnType<typeof useCurrentUser>);

    renderProtectedRoutes();

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Loading")).toBeInTheDocument();
    expect(screen.queryByText("Protected Dashboard")).not.toBeInTheDocument();
    expect(screen.queryByText("Login Page")).not.toBeInTheDocument();
  });

  it("Should redirect to /login when unauthenticated (401 error)", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new ApiError("Authentication required", 401),
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderProtectedRoutes();

    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(screen.queryByText("Protected Dashboard")).not.toBeInTheDocument();
  });

  it("Should redirect to /login when user data is missing even if isLoading and isError are false", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderProtectedRoutes();

    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(screen.queryByText("Protected Dashboard")).not.toBeInTheDocument();
  });

  it("Should render Outlet child route when authenticated", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: makeUser(),
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderProtectedRoutes();

    expect(screen.getByText("Protected Dashboard")).toBeInTheDocument();
    expect(screen.queryByText("Login Page")).not.toBeInTheDocument();
  });
});
