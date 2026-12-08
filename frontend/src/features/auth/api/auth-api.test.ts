import { ApiError } from "../../../lib/utils/api-error";
import { makeUser } from "../../../lib/utils/test-utils";
import { getCurrentUser, login } from "./auth-api";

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
});
