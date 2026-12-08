import { ApiError } from "../../../lib/utils/api-error";
import {
  makeCalendar,
  makeCalendarResponse,
} from "../../../lib/utils/test-utils";
import {
  createCalendar,
  deleteCalendar,
  getAllCalendarColors,
  getAllCalendars,
  updateCalendar,
} from "./calendar-api";

const API_URL = import.meta.env.VITE_API_URL;

describe("calendar-api", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const mockCalendarResponses = [
    makeCalendarResponse(),
    makeCalendarResponse({ id: 2, name: "Family", color: "PURPLE" }),
  ];

  const mockCalendars = [
    makeCalendar(),
    makeCalendar({ id: 2, name: "Family", color: "purple" }),
  ];

  const mockErrorResponse = {
    status: 404,
    error: "Not Found",
    message: "Something went wrong with the fetch",
  };

  const mockCalendar = makeCalendar({ name: "New calendar", color: "blue" });

  const mockFormData = makeCalendar({ name: "New calendar", color: "blue" });

  describe("getAllCalendars", () => {
    it("Should return an array of calendars on successful fetch", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockCalendarResponses,
      } as Response);

      const result = await getAllCalendars();

      expect(result).toEqual(mockCalendars);
      expect(fetch).toHaveBeenCalledWith(`${API_URL}/calendars`, {
        credentials: "include",
      });
    });

    it("Should throw an ApiError for !response.ok", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => mockErrorResponse,
      } as Response);

      await expect(getAllCalendars()).rejects.toThrow(
        new ApiError("Something went wrong with the fetch", 404),
      );
    });

    it("Should throw an error when fetch throws an error", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Network connection failed"),
      );

      await expect(getAllCalendars()).rejects.toThrow(
        "Network connection failed",
      );
    });
  });

  describe("createCalendar", () => {
    it("Should return a calendar on successful create", async () => {
      const mockCalendarResponse = makeCalendarResponse({
        name: "New calendar",
        color: "BLUE",
      });

      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => mockCalendarResponse,
      } as Response);

      const result = await createCalendar(mockFormData);

      expect(fetch).toHaveBeenCalledWith(`${API_URL}/calendars`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mockFormData),
      });
      expect(result).toEqual(mockCalendar);
    });

    it("Should throw an ApiError when response.status !== 201", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => mockErrorResponse,
      } as Response);

      await expect(createCalendar(mockFormData)).rejects.toThrow(
        new ApiError("Something went wrong with the fetch", 400),
      );
    });

    it("Should throw an error when fetch throws an error", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Oops could not create calendar"),
      );

      await expect(createCalendar(mockFormData)).rejects.toThrow(
        "Oops could not create calendar",
      );
    });
  });

  describe("updateCalendar", () => {
    it("Should return a calendar on successful update", async () => {
      const mockCalendarResponse = makeCalendarResponse({
        name: "New calendar",
        color: "BLUE",
      });

      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockCalendarResponse,
      } as Response);

      const result = await updateCalendar(1, mockFormData);

      expect(fetch).toHaveBeenCalledWith(`${API_URL}/calendars/1`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mockFormData),
      });
      expect(result).toEqual(mockCalendar);
    });

    it("Should throw an ApiError when !response.ok", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => mockErrorResponse,
      } as Response);

      await expect(updateCalendar(1, mockFormData)).rejects.toThrow(
        new ApiError("Something went wrong with the fetch", 400),
      );
    });

    it("Should throw an error when fetch throws an error", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Oops could not update calendar"),
      );

      await expect(updateCalendar(1, mockFormData)).rejects.toThrow(
        "Oops could not update calendar",
      );
    });
  });

  describe("deleteCalendar", () => {
    it("Should return true on successful delete", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 204,
      } as Response);

      const result = await deleteCalendar(1);

      expect(fetch).toHaveBeenCalledWith(`${API_URL}/calendars/1`, {
        method: "DELETE",
        credentials: "include",
      });
      expect(result).toBe(true);
    });

    it("Should throw an ApiError when !response.ok", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => mockErrorResponse,
      } as Response);

      await expect(deleteCalendar(1)).rejects.toThrow(
        new ApiError("Something went wrong with the fetch", 404),
      );
    });

    it("Should throw an error when fetch throws an error", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Oops could not delete calendar"),
      );

      await expect(deleteCalendar(1)).rejects.toThrow(
        "Oops could not delete calendar",
      );
    });
  });

  describe("getAllCalendarColors", () => {
    const mockCalendarColors = ["PURPLE", "BLUE", "GREEN"];

    it("Should return an array of colors on successful fetch", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockCalendarColors,
      } as Response);

      const result = await getAllCalendarColors();

      expect(result).toEqual(mockCalendarColors);
      expect(fetch).toHaveBeenCalledWith(`${API_URL}/calendars/colors`, {
        credentials: "include",
      });
    });

    it("Should throw an ApiError for !response.ok", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => mockErrorResponse,
      } as Response);

      await expect(getAllCalendarColors()).rejects.toThrow(
        new ApiError("Something went wrong with the fetch", 404),
      );
    });

    it("Should throw an error when fetch throws an error", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Network connection failed"),
      );

      await expect(getAllCalendarColors()).rejects.toThrow(
        "Network connection failed",
      );
    });
  });
});
