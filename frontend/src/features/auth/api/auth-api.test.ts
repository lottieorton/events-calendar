import { ApiError } from "../../../lib/utils/api-error";
import { makeUser } from "../../../lib/utils/test-utils";
import { getCurrentUser, login, logout, register } from "./auth-api";

const API_URL = import.meta.env.VITE_API_URL;

describe("auth-api", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const mockUser = makeUser();

  describe("getCurrentUser", () => {
    it("Should return the authenticated user with credentials included", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockUser,
      } as Response);

      const result = await getCurrentUser();

      expect(fetch).toHaveBeenCalledWith(`${API_URL}/users/current`, {
        credentials: "include",
      });
      expect(result).toEqual(mockUser);
    });

    it("Should throw an ApiError on 401 Unauthorized", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({
          status: 401,
          error: "Unauthorized",
          message: "Authentication required",
        }),
      } as Response);

      await expect(getCurrentUser()).rejects.toThrow(
        new ApiError("Authentication required", 401),
      );
    });

    it("Should throw an error when fetch throws an error", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Network connection failed"),
      );

      await expect(getCurrentUser()).rejects.toThrow(
        "Network connection failed",
      );
    });
  });

  describe("login", () => {
    const credentials = {
      email: "alice@example.com",
      password: "Password123!",
    };

    it("Should return user on successful POST /auth/login with credentials included", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockUser,
      } as Response);

      const result = await login(credentials);

      expect(fetch).toHaveBeenCalledWith(`${API_URL}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      expect(result).toEqual(mockUser);
    });

    it("Should throw an ApiError with backend message on 401 invalid credentials", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({
          status: 401,
          error: "Unauthorized",
          message: "Invalid email or password",
        }),
      } as Response);

      await expect(login(credentials)).rejects.toThrow(
        new ApiError("Invalid email or password", 401),
      );
    });

    it("Should throw an error when fetch throws an error", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Network connection failed"),
      );

      await expect(login(credentials)).rejects.toThrow(
        "Network connection failed",
      );
    });
  });

  describe("register", () => {
    const payload = {
      firstName: "Alice",
      lastName: "Smith",
      email: "alice@example.com",
      password: "Password123!",
    };

    it("Should return user on 201 Created POST /auth/register with credentials included", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => mockUser,
      } as Response);

      const result = await register(payload);

      expect(fetch).toHaveBeenCalledWith(`${API_URL}/auth/register`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      expect(result).toEqual(mockUser);
    });

    it("Should throw an ApiError when response.status !== 201", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({
          status: 400,
          error: "Bad Request",
          message: "Validation failed",
        }),
      } as Response);

      await expect(register(payload)).rejects.toThrow(
        new ApiError("Validation failed", 400),
      );
    });

    it("Should throw an error when fetch throws an error", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Network connection failed"),
      );

      await expect(register(payload)).rejects.toThrow(
        "Network connection failed",
      );
    });
  });

  describe("logout", () => {
    it("Should resolve on 204 No Content POST /auth/logout with credentials included", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 204,
      } as Response);

      await expect(logout()).resolves.toBeUndefined();

      expect(fetch).toHaveBeenCalledWith(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    });

    it("Should throw an ApiError when !response.ok", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({
          status: 500,
          error: "Internal Server Error",
          message: "Logout failed on server",
        }),
      } as Response);

      await expect(logout()).rejects.toThrow(
        new ApiError("Logout failed on server", 500),
      );
    });

    it("Should throw an error when fetch throws an error", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Network connection failed"),
      );

      await expect(logout()).rejects.toThrow("Network connection failed");
    });
  });
});
