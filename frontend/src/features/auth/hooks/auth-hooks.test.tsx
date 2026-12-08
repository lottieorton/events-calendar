import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { toast } from "react-toastify";
import { ApiError } from "../../../lib/utils/api-error";
import { makeUser } from "../../../lib/utils/test-utils";
import { getCurrentUser, login, logout, register } from "../api/auth-api";
import {
  CURRENT_USER_KEY,
  useCurrentUser,
  useLogin,
  useLogout,
  useRegister,
} from "./auth-hooks";

const mockNavigate = vi.fn();

vi.mock("react-toastify", () => ({
  toast: {
    error: vi.fn(),
  },
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../api/auth-api", () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
}));

const createTestContext = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: 2,
      },
    },
  });

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );

  return { queryClient, wrapper };
};

describe("auth-hooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockUser = makeUser();

  describe("useCurrentUser", () => {
    it("Should return current user when authenticated", async () => {
      vi.mocked(getCurrentUser).mockResolvedValueOnce(mockUser);
      const { wrapper } = createTestContext();

      const { result } = renderHook(() => useCurrentUser(), { wrapper });

      expect(result.current.isLoading).toBe(true);
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
        expect(result.current.data).toEqual(mockUser);
        expect(getCurrentUser).toHaveBeenCalledOnce();
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isError).toBe(false);
      });
    });

    it("Should fail fast without retrying on 401 Unauthorized", async () => {
      vi.mocked(getCurrentUser).mockRejectedValueOnce(
        new ApiError("Authentication required", 401),
      );
      const { wrapper } = createTestContext();

      const { result } = renderHook(() => useCurrentUser(), { wrapper });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
        expect(result.current.error?.status).toBe(401);
        expect(result.current.error?.message).toBe("Authentication required");
        expect(getCurrentUser).toHaveBeenCalledOnce();
      });
    });
  });

  describe("useLogin", () => {
    const credentials = {
      email: "alice@example.com",
      password: "Password123!",
    };

    it("Should return user, populate currentUser cache and navigate to / on successful login", async () => {
      vi.mocked(login).mockResolvedValueOnce(mockUser);
      const { queryClient, wrapper } = createTestContext();

      const { result } = renderHook(() => useLogin(), { wrapper });

      act(() => {
        result.current.mutate(credentials);
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
        expect(login).toHaveBeenCalledOnce();
        expect(login).toHaveBeenCalledWith(credentials);
        expect(result.current.data).toEqual(mockUser);
        expect(queryClient.getQueryData([CURRENT_USER_KEY])).toEqual(mockUser);
        expect(mockNavigate).toHaveBeenCalledWith("/", { replace: true });
      });
    });

    it("Should expose ApiError and not update cache or navigate on failed login", async () => {
      vi.mocked(login).mockRejectedValueOnce(
        new ApiError("Invalid email or password", 401),
      );
      const { queryClient, wrapper } = createTestContext();

      const { result } = renderHook(() => useLogin(), { wrapper });

      act(() => {
        result.current.mutate(credentials);
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
        expect(result.current.error?.message).toBe("Invalid email or password");
        expect(result.current.error?.status).toBe(401);
        expect(queryClient.getQueryData([CURRENT_USER_KEY])).toBeUndefined();
        expect(mockNavigate).not.toHaveBeenCalled();
      });
    });
  });

  describe("useRegister", () => {
    const payload = {
      firstName: "Alice",
      lastName: "Smith",
      email: "alice@example.com",
      password: "Password123!",
    };

    it("Should return user, populate currentUser cache and navigate to / on successful registration", async () => {
      vi.mocked(register).mockResolvedValueOnce(mockUser);
      const { queryClient, wrapper } = createTestContext();

      const { result } = renderHook(() => useRegister(), { wrapper });

      act(() => {
        result.current.mutate(payload);
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
        expect(register).toHaveBeenCalledOnce();
        expect(register).toHaveBeenCalledWith(payload);
        expect(result.current.data).toEqual(mockUser);
        expect(queryClient.getQueryData([CURRENT_USER_KEY])).toEqual(mockUser);
        expect(mockNavigate).toHaveBeenCalledWith("/", { replace: true });
      });
    });

    it("Should expose ApiError and not update cache or navigate on failed registration", async () => {
      vi.mocked(register).mockRejectedValueOnce(
        new ApiError("An account with this email already exists", 409),
      );
      const { queryClient, wrapper } = createTestContext();

      const { result } = renderHook(() => useRegister(), { wrapper });

      act(() => {
        result.current.mutate(payload);
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
        expect(result.current.error?.message).toBe(
          "An account with this email already exists",
        );
        expect(result.current.error?.status).toBe(409);
        expect(queryClient.getQueryData([CURRENT_USER_KEY])).toBeUndefined();
        expect(mockNavigate).not.toHaveBeenCalled();
      });
    });
  });

  describe("useLogout", () => {
    it("Should clear query cache and navigate to /login on successful logout", async () => {
      vi.mocked(logout).mockResolvedValueOnce(undefined);
      const { queryClient, wrapper } = createTestContext();
      queryClient.setQueryData([CURRENT_USER_KEY], mockUser);
      queryClient.setQueryData(["calendars"], [{ id: 1, name: "Personal" }]);
      queryClient.setQueryData(["events"], [{ id: 1, title: "Meeting" }]);

      const { result } = renderHook(() => useLogout(), { wrapper });

      act(() => {
        result.current.mutate();
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
        expect(logout).toHaveBeenCalledOnce();
        expect(queryClient.getQueryData([CURRENT_USER_KEY])).toBeUndefined();
        expect(queryClient.getQueryData(["calendars"])).toBeUndefined();
        expect(queryClient.getQueryData(["events"])).toBeUndefined();
        expect(mockNavigate).toHaveBeenCalledWith("/login", { replace: true });
        expect(toast.error).not.toHaveBeenCalled();
      });
    });

    it("Should show toast error and preserve cache without navigating on failed logout", async () => {
      vi.mocked(logout).mockRejectedValueOnce(
        new ApiError("Failed to log out", 500),
      );
      const { queryClient, wrapper } = createTestContext();
      queryClient.setQueryData([CURRENT_USER_KEY], mockUser);

      const { result } = renderHook(() => useLogout(), { wrapper });

      act(() => {
        result.current.mutate();
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
        expect(toast.error).toHaveBeenCalledWith("Failed to log out");
        expect(queryClient.getQueryData([CURRENT_USER_KEY])).toEqual(mockUser);
        expect(mockNavigate).not.toHaveBeenCalled();
      });
    });

    it("Should show fallback toast message when logout error has no message", async () => {
      vi.mocked(logout).mockRejectedValueOnce(new ApiError("", 500));
      const { wrapper } = createTestContext();

      const { result } = renderHook(() => useLogout(), { wrapper });

      act(() => {
        result.current.mutate();
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
        expect(toast.error).toHaveBeenCalledWith(
          "Failed to log out. Please try again.",
        );
      });
    });
  });
});
