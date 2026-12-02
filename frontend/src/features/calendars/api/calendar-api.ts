import { toApiError } from "../../../lib/utils/api-error";
import type { CalendarFormValues } from "../components/CalendarForm/schema";
import type { Calendar, CalendarResponse } from "../types";
import { toCalendar } from "../utils/calendar-utils";

const API_URL = import.meta.env.VITE_API_URL;

export const getAllCalendars = async (): Promise<Calendar[]> => {
  const response = await fetch(`${API_URL}/calendars`);
  if (!response.ok) {
    throw await toApiError(response, "Failed to fetch calendars");
  }
  const data: CalendarResponse[] = await response.json();

  return data.map(toCalendar);
};

export const createCalendar = async (
  formData: CalendarFormValues,
): Promise<Calendar> => {
  const response = await fetch(`${API_URL}/calendars`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

  if (response.status !== 201) {
    throw await toApiError(response, "Failed to create calendar");
  }
  const data: CalendarResponse = await response.json();

  return toCalendar(data);
};

export const updateCalendar = async (
  id: number,
  formData: CalendarFormValues,
): Promise<Calendar> => {
  const response = await fetch(`${API_URL}/calendars/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

  if (!response.ok) {
    throw await toApiError(response, "Failed to update calendar");
  }
  const data: CalendarResponse = await response.json();

  return toCalendar(data);
};

export const deleteCalendar = async (id: number): Promise<boolean> => {
  const response = await fetch(`${API_URL}/calendars/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw await toApiError(response, "Failed to delete calendar");
  }
  return true;
};

export const getAllCalendarColors = async (): Promise<string[]> => {
  const response = await fetch(`${API_URL}/calendars/colors`);

  if (!response.ok) {
    throw await toApiError(response, "Failed to fetch calendar colors");
  }

  return response.json();
};
