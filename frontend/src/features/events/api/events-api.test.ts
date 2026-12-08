import { ApiError } from "../../../lib/utils/api-error";
import { makeEvent, makeEventResponse } from "../../../lib/utils/test-utils";
import {
  createEvent,
  deleteEvent,
  getAllEvents,
  updateEvent,
} from "./events-api";

const API_URL = import.meta.env.VITE_API_URL;

describe("events-api", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const mockEventResponse = makeEventResponse();

  const mockEvent = makeEvent({
    ...mockEventResponse,
    calendar: {
      color: "blue",
      id: 1,
      name: "Personal",
    },
    startAt: new Date(2026, 10, 13, 17, 0, 0),
    endAt: new Date(2026, 10, 13, 18, 0, 0),
  });

  const mockEventListResponse = [
    makeEventResponse(),
    makeEventResponse({
      id: 2,
      startAt: new Date(2026, 10, 20, 17, 0, 0).toISOString(),
      endAt: new Date(2026, 10, 20, 18, 0, 0).toISOString(),
    }),
  ];

  const mockEvents = [
    makeEvent({
      ...mockEventListResponse[0],
      calendar: {
        color: "blue",
        id: 1,
        name: "Personal",
      },
      startAt: new Date(2026, 10, 13, 17, 0, 0),
      endAt: new Date(2026, 10, 13, 18, 0, 0),
    }),
    makeEvent({
      ...mockEventListResponse[1],
      calendar: {
        color: "blue",
        id: 1,
        name: "Personal",
      },
      id: 2,
      startAt: new Date(2026, 10, 20, 17, 0, 0),
      endAt: new Date(2026, 10, 20, 18, 0, 0),
    }),
  ];

  const mockFormData = {
    title: "Hair cut",
    description: "Go to the salon for a cut and blowdry",
    calendarId: 1,
    startAt: new Date(2026, 10, 5, 10, 0, 0),
    endAt: new Date(2026, 10, 5, 10, 30, 0),
    isAllDay: false,
  };

  const mockErrorResponse = {
    status: 404,
    error: "Not Found",
    message: "Something went wrong with the fetch",
  };

  describe("getAllEvents", () => {
    it("Should return an array of events on successful fetch", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockEventListResponse,
      } as Response);

      const result = await getAllEvents();

      expect(result).toEqual(mockEvents);
      expect(fetch).toHaveBeenCalledWith(`${API_URL}/events`, {
        credentials: "include",
      });
    });

    it("Should remove any null events", async () => {
      const mockEventResponse = [
        makeEventResponse(),
        makeEventResponse({
          id: 2,
          startAt: new Date(2026, 10, 20, 17, 0, 0).toISOString(),
          endAt: new Date(2026, 10, 20, 18, 0, 0).toISOString(),
        }),
        makeEventResponse({
          id: 3,
          startAt: "invalid",
          endAt: new Date(2026, 10, 20, 18, 0, 0).toISOString(),
        }),
      ];
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockEventResponse,
      } as Response);

      const result = await getAllEvents();

      expect(result.length).toBe(2);
      expect(result).toEqual(mockEvents);
    });

    it("Should throw an ApiError when !response.ok", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => mockErrorResponse,
      } as Response);

      await expect(getAllEvents()).rejects.toThrow(
        new ApiError("Something went wrong with the fetch", 404),
      );
    });

    it("Should throw an error when fetch fails", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Network connection failed"),
      );

      await expect(getAllEvents()).rejects.toThrow("Network connection failed");
    });
  });

  describe("createEvent", () => {
    it("Should return an event on successful create", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => mockEventResponse,
      } as Response);

      const result = await createEvent(mockFormData);

      expect(fetch).toHaveBeenCalledWith(`${API_URL}/events`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mockFormData),
      });
      expect(result).toEqual(mockEvent);
    });

    it("Should throw an ApiError when response.status !== 201", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => mockErrorResponse,
      } as Response);

      await expect(createEvent(mockFormData)).rejects.toThrow(
        new ApiError("Something went wrong with the fetch", 400),
      );
    });

    it("Should throw an error when fails to convert response to an event", async () => {
      const mockInvalidEventResponse = makeEventResponse({
        startAt: "invalid",
      });

      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => mockInvalidEventResponse,
      } as Response);

      await expect(createEvent(mockFormData)).rejects.toThrow(
        new Error("Failed to map event response"),
      );
    });

    it("Should throw an error when create fails", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Network connection failed"),
      );

      await expect(createEvent(mockFormData)).rejects.toThrow(
        "Network connection failed",
      );
    });
  });

  describe("updateEvent", () => {
    it("Should return an event on successful update", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockEventResponse,
      } as Response);

      const result = await updateEvent(1, mockFormData);

      expect(fetch).toHaveBeenCalledWith(`${API_URL}/events/1`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mockFormData),
      });
      expect(result).toEqual(mockEvent);
    });

    it("Should throw an ApiError when !response.ok", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => mockErrorResponse,
      } as Response);

      await expect(updateEvent(1, mockFormData)).rejects.toThrow(
        new ApiError("Something went wrong with the fetch", 400),
      );
    });

    it("Should throw an error when fails to convert response to an event", async () => {
      const mockInvalidEventResponse = makeEventResponse({
        startAt: "invalid",
      });

      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockInvalidEventResponse,
      } as Response);

      await expect(updateEvent(1, mockFormData)).rejects.toThrow(
        new Error("Failed to map event response"),
      );
    });

    it("Should throw an error when update fails", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Unable to update event"),
      );

      await expect(updateEvent(1, mockFormData)).rejects.toThrow(
        new Error("Unable to update event"),
      );
    });
  });

  describe("deleteEvent", () => {
    it("Should return true on successful delete", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: true,
        status: 204,
      } as Response);

      const result = await deleteEvent(1);

      expect(fetch).toHaveBeenCalledWith(`${API_URL}/events/1`, {
        method: "DELETE",
        credentials: "include",
      });
      expect(result).toEqual(true);
    });

    it("Should throw an ApiError when !response.ok", async () => {
      vi.spyOn(window, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 404,
      } as Response);

      await expect(deleteEvent(1)).rejects.toThrow(
        new ApiError("Failed to delete event", 404),
      );
    });

    it("Should throw an error when delete fails", async () => {
      vi.spyOn(window, "fetch").mockRejectedValueOnce(
        new Error("Something went wrong"),
      );

      await expect(deleteEvent(1)).rejects.toThrow(
        new Error("Something went wrong"),
      );
    });
  });
});
