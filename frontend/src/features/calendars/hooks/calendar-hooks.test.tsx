import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createCalendar,
  deleteCalendar,
  getAllCalendarColors,
  getAllCalendars,
  updateCalendar,
} from "../api/calendar-api";
import { act, type ReactNode } from "react";
import { makeCalendar } from "../../../lib/utils/test-utils";
import {
  useCalendarColors,
  useCalendars,
  useCreateCalendar,
  useDeleteCalendar,
  useUpdateCalendar,
} from "./calendar-hooks";
import { renderHook, waitFor } from "@testing-library/react";

vi.mock("../api/calendar-api", () => ({
  getAllCalendars: vi.fn(),
  createCalendar: vi.fn(),
  updateCalendar: vi.fn(),
  deleteCalendar: vi.fn(),
  getAllCalendarColors: vi.fn(),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe("calendar-hooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockCalendar = makeCalendar();

  const mockCalendars = [
    makeCalendar(),
    makeCalendar({ id: 2, name: "Family", color: "purple" }),
  ];

  const mockFormData = {
    name: "Holidays",
    color: "blue",
  };

  describe("useCalendars", () => {
    it("Should return calendars on successful getAllCalendars", async () => {
      vi.mocked(getAllCalendars).mockResolvedValueOnce(mockCalendars);

      const { result } = renderHook(() => useCalendars(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);
      expect(result.current.isSuccess).toBe(false);
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
        expect(getAllCalendars).toHaveBeenCalledOnce();
        expect(result.current.data).toEqual(mockCalendars);
        expect(result.current.isLoading).toBe(false);
      });
    });

    it("Should return isError when fetching calendars errors", async () => {
      vi.mocked(getAllCalendars).mockRejectedValueOnce(
        new Error("Oops something went wrong with fetching calendars"),
      );

      const { result } = renderHook(() => useCalendars(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);
      await waitFor(() => {
        expect(result.current.isError).toBe(true);
        expect(result.current.isSuccess).toBe(false);
        expect(result.current.error?.message).toBe(
          "Oops something went wrong with fetching calendars",
        );
        expect(getAllCalendars).toHaveBeenCalledOnce();
        expect(result.current.data).toBe(undefined);
      });
    });
  });

  describe("useCreateCalendar", () => {
    it("Should return calendar on successful create", async () => {
      vi.mocked(createCalendar).mockResolvedValueOnce(mockCalendar);

      const { result } = renderHook(() => useCreateCalendar(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isPending).toBe(false);
      expect(result.current.isSuccess).toBe(false);
      act(() => {
        result.current.mutate(mockFormData);
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
        expect(createCalendar).toHaveBeenCalledOnce();
        expect(createCalendar).toHaveBeenCalledWith(mockFormData);
        expect(result.current.data).toEqual(mockCalendar);
        expect(result.current.isPending).toBe(false);
      });
    });

    it("Should cause useCalendars to be refetched on successful create", async () => {
      vi.mocked(getAllCalendars)
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([mockCalendar]);
      vi.mocked(createCalendar).mockResolvedValueOnce(mockCalendar);
      const wrapper = createWrapper();
      const { result } = renderHook(
        () => ({
          query: useCalendars(),
          mutation: useCreateCalendar(),
        }),
        { wrapper },
      );

      await waitFor(() => {
        expect(result.current.query.data).toEqual([]);
      });
      expect(getAllCalendars).toHaveBeenCalledOnce();
      act(() => {
        result.current.mutation.mutate(mockFormData);
      });

      await waitFor(() => {
        expect(result.current.mutation.isSuccess).toBe(true);
        expect(createCalendar).toHaveBeenCalledOnce();
        expect(getAllCalendars).toHaveBeenCalledTimes(2);
        expect(result.current.query.data).toEqual([mockCalendar]);
      });
    });

    it("Should return isError when creating calendar errors", async () => {
      vi.mocked(getAllCalendars).mockResolvedValueOnce(mockCalendars);
      vi.mocked(createCalendar).mockRejectedValueOnce(
        new Error("Oops could not create calendar"),
      );
      const wrapper = createWrapper();

      const { result } = renderHook(
        () => ({
          query: useCalendars(),
          mutation: useCreateCalendar(),
        }),
        { wrapper },
      );

      await waitFor(() => {
        expect(result.current.query.data).toEqual(mockCalendars);
      });
      expect(getAllCalendars).toHaveBeenCalledOnce();
      act(() => {
        result.current.mutation.mutate(mockFormData);
      });

      await waitFor(() => {
        expect(result.current.mutation.isSuccess).toBe(false);
        expect(result.current.mutation.isError).toBe(true);
        expect(result.current.mutation.error?.message).toBe(
          "Oops could not create calendar",
        );
        expect(createCalendar).toHaveBeenCalledOnce();
        expect(getAllCalendars).toHaveBeenCalledOnce();
      });
    });
  });

  describe("useUpdateCalendar", () => {
    it("Should return calendar on successful update", async () => {
      vi.mocked(updateCalendar).mockResolvedValueOnce(mockCalendar);

      const { result } = renderHook(() => useUpdateCalendar(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isPending).toBe(false);
      expect(result.current.isSuccess).toBe(false);
      act(() => {
        result.current.mutate({ id: 1, formData: mockFormData });
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
        expect(updateCalendar).toHaveBeenCalledOnce();
        expect(updateCalendar).toHaveBeenCalledWith(1, mockFormData);
        expect(result.current.data).toEqual(mockCalendar);
        expect(result.current.isPending).toBe(false);
      });
    });

    it("Should cause useCalendars to be refetched on successful update", async () => {
      const mockUpdatedCalendar = makeCalendar({
        name: "Updated",
        color: "blue",
      });

      vi.mocked(getAllCalendars)
        .mockResolvedValueOnce([mockCalendar])
        .mockResolvedValueOnce([mockUpdatedCalendar]);
      vi.mocked(updateCalendar).mockResolvedValueOnce(mockUpdatedCalendar);
      const wrapper = createWrapper();
      const { result } = renderHook(
        () => ({
          query: useCalendars(),
          mutation: useUpdateCalendar(),
        }),
        { wrapper },
      );

      await waitFor(() => {
        expect(result.current.query.data).toEqual([mockCalendar]);
      });
      expect(getAllCalendars).toHaveBeenCalledOnce();
      act(() => {
        result.current.mutation.mutate({ id: 1, formData: mockFormData });
      });

      await waitFor(() => {
        expect(result.current.mutation.isSuccess).toBe(true);
        expect(updateCalendar).toHaveBeenCalledOnce();
        expect(getAllCalendars).toHaveBeenCalledTimes(2);
        expect(result.current.query.data).toEqual([mockUpdatedCalendar]);
      });
    });

    it("Should return isError when updating calendar errors", async () => {
      vi.mocked(getAllCalendars).mockResolvedValueOnce(mockCalendars);
      vi.mocked(updateCalendar).mockRejectedValueOnce(
        new Error("Oops could not update calendar"),
      );
      const wrapper = createWrapper();

      const { result } = renderHook(
        () => ({
          query: useCalendars(),
          mutation: useUpdateCalendar(),
        }),
        { wrapper },
      );

      await waitFor(() => {
        expect(result.current.query.data).toEqual(mockCalendars);
      });
      expect(getAllCalendars).toHaveBeenCalledOnce();
      act(() => {
        result.current.mutation.mutate({ id: 1, formData: mockFormData });
      });

      await waitFor(() => {
        expect(result.current.mutation.isSuccess).toBe(false);
        expect(result.current.mutation.isError).toBe(true);
        expect(result.current.mutation.error?.message).toBe(
          "Oops could not update calendar",
        );
        expect(updateCalendar).toHaveBeenCalledOnce();
        expect(getAllCalendars).toHaveBeenCalledOnce();
      });
    });
  });

  describe("useDeleteCalendar", () => {
    it("Should return calendar on successful delete", async () => {
      vi.mocked(deleteCalendar).mockResolvedValueOnce(true);

      const { result } = renderHook(() => useDeleteCalendar(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isPending).toBe(false);
      expect(result.current.isSuccess).toBe(false);
      act(() => {
        result.current.mutate(1);
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
        expect(deleteCalendar).toHaveBeenCalledOnce();
        expect(deleteCalendar).toHaveBeenCalledWith(1);
        expect(result.current.data).toBe(true);
        expect(result.current.isPending).toBe(false);
      });
    });

    it("Should cause useCalendars to be refetched on successful delete", async () => {
      vi.mocked(getAllCalendars)
        .mockResolvedValueOnce([mockCalendar])
        .mockResolvedValueOnce([]);
      vi.mocked(deleteCalendar).mockResolvedValueOnce(true);
      const wrapper = createWrapper();
      const { result } = renderHook(
        () => ({
          query: useCalendars(),
          mutation: useDeleteCalendar(),
        }),
        { wrapper },
      );

      await waitFor(() => {
        expect(result.current.query.data).toEqual([mockCalendar]);
      });
      expect(getAllCalendars).toHaveBeenCalledOnce();
      act(() => {
        result.current.mutation.mutate(1);
      });

      await waitFor(() => {
        expect(result.current.mutation.isSuccess).toBe(true);
        expect(deleteCalendar).toHaveBeenCalledOnce();
        expect(getAllCalendars).toHaveBeenCalledTimes(2);
        expect(result.current.query.data).toEqual([]);
      });
    });

    it("Should return isError when deleting calendar errors", async () => {
      vi.mocked(getAllCalendars).mockResolvedValueOnce(mockCalendars);
      vi.mocked(deleteCalendar).mockRejectedValueOnce(
        new Error("Oops could not delete calendar"),
      );
      const wrapper = createWrapper();

      const { result } = renderHook(
        () => ({
          query: useCalendars(),
          mutation: useDeleteCalendar(),
        }),
        { wrapper },
      );

      await waitFor(() => {
        expect(result.current.query.data).toEqual(mockCalendars);
      });
      expect(getAllCalendars).toHaveBeenCalledOnce();
      act(() => {
        result.current.mutation.mutate(1);
      });

      await waitFor(() => {
        expect(result.current.mutation.isSuccess).toBe(false);
        expect(result.current.mutation.isError).toBe(true);
        expect(result.current.mutation.error?.message).toBe(
          "Oops could not delete calendar",
        );
        expect(deleteCalendar).toHaveBeenCalledOnce();
        expect(getAllCalendars).toHaveBeenCalledOnce();
      });
    });
  });

  describe("useCalendarColors", () => {
    const mockCalendarColors = ["PURPLE", "BLUE", "GREEN"];

    it("Should return colors on successful getAllCalendarColors", async () => {
      vi.mocked(getAllCalendarColors).mockResolvedValueOnce(mockCalendarColors);

      const { result } = renderHook(() => useCalendarColors(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);
      expect(result.current.isSuccess).toBe(false);
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
        expect(getAllCalendarColors).toHaveBeenCalledOnce();
        expect(result.current.data).toEqual(mockCalendarColors);
        expect(result.current.isLoading).toBe(false);
      });
    });

    it("Should return isError when fetching calendars errors", async () => {
      vi.mocked(getAllCalendarColors).mockRejectedValueOnce(
        new Error("Oops something went wrong with fetching calendar colors"),
      );

      const { result } = renderHook(() => useCalendarColors(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);
      await waitFor(() => {
        expect(result.current.isError).toBe(true);
        expect(result.current.isSuccess).toBe(false);
        expect(result.current.error?.message).toBe(
          "Oops something went wrong with fetching calendar colors",
        );
        expect(getAllCalendarColors).toHaveBeenCalledOnce();
        expect(result.current.data).toBe(undefined);
      });
    });
  });
});
