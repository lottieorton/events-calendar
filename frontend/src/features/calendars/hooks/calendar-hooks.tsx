import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Calendar } from "../types";
import {
  createCalendar,
  deleteCalendar,
  getAllCalendarColors,
  getAllCalendars,
  updateCalendar,
} from "../api/calendar-api";
import type { CalendarFormValues } from "../components/CalendarForm/schema";

export const CALENDAR_KEY = "calendars";
export const CALENDAR_COLOR_KEY = "calendar-colors";

export function useCalendars() {
  return useQuery<Calendar[]>({
    queryKey: [CALENDAR_KEY],
    queryFn: () => getAllCalendars(),
  });
}

export function useCreateCalendar() {
  const queryClient = useQueryClient();

  return useMutation<Calendar, Error, CalendarFormValues>({
    mutationFn: (formData) => createCalendar(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CALENDAR_KEY] });
    },
  });
}

interface UpdateCalendarPayload {
  id: number;
  formData: CalendarFormValues;
}

export function useUpdateCalendar() {
  const queryClient = useQueryClient();

  return useMutation<Calendar, Error, UpdateCalendarPayload>({
    mutationFn: ({ id, formData }) => updateCalendar(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CALENDAR_KEY] });
    },
  });
}

export function useDeleteCalendar() {
  const queryClient = useQueryClient();

  return useMutation<boolean, Error, number>({
    mutationFn: (id) => deleteCalendar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CALENDAR_KEY] });
    },
  });
}

export function useCalendarColors() {
  return useQuery<string[]>({
    queryKey: [CALENDAR_COLOR_KEY],
    queryFn: () => getAllCalendarColors(),
  });
}
