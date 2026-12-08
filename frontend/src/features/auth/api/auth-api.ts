import { toApiError } from "../../../lib/utils/api-error";
import { apiFetch } from "../../../lib/utils/api-fetch";
import type { LoginFormValues } from "../components/LoginForm/schema";
import type { User } from "../types";

export const getCurrentUser = async (): Promise<User> => {
  const response = await apiFetch("/users/current");

  if (!response.ok) {
    throw await toApiError(response, "Failed to fetch current user");
  }

  return response.json();
};

export const login = async (formData: LoginFormValues): Promise<User> => {
  const response = await apiFetch("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

  if (!response.ok) {
    throw await toApiError(response, "Failed to log in");
  }

  return response.json();
};
