import { apiFetch } from "./api-fetch";

const API_URL = import.meta.env.VITE_API_URL;

describe("apiFetch", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("Should prepend API_URL and include credentials by default", async () => {
    const mockResponse = { ok: true, status: 200 } as Response;
    vi.spyOn(window, "fetch").mockResolvedValueOnce(mockResponse);

    const result = await apiFetch("/users/current");

    expect(fetch).toHaveBeenCalledWith(`${API_URL}/users/current`, {
      credentials: "include",
    });
    expect(result).toBe(mockResponse);
  });

  it("Should forward custom RequestInit options while enforcing credentials: include", async () => {
    const mockResponse = { ok: true, status: 200 } as Response;
    vi.spyOn(window, "fetch").mockResolvedValueOnce(mockResponse);

    await apiFetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "alice@example.com", password: "secret" }),
    });

    expect(fetch).toHaveBeenCalledWith(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "alice@example.com", password: "secret" }),
      credentials: "include",
    });
  });
});
