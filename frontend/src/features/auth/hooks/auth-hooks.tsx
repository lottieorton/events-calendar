import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import type { ApiError } from "../../../lib/utils/api-error";
import { getCurrentUser, login, logout, register } from "../api/auth-api";
import type { LoginFormValues } from "../components/LoginForm/schema";
import type { RegisterPayload, User } from "../types";

export const CURRENT_USER_KEY = "currentUser";

export function useCurrentUser() {
  return useQuery<User, ApiError>({
    queryKey: [CURRENT_USER_KEY],
    queryFn: () => getCurrentUser(),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation<User, ApiError, LoginFormValues>({
    mutationFn: (formData) => login(formData),
    onSuccess: (user) => {
      queryClient.setQueryData([CURRENT_USER_KEY], user);
      navigate("/", { replace: true });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation<User, ApiError, RegisterPayload>({
    mutationFn: (payload) => register(payload),
    onSuccess: (user) => {
      queryClient.setQueryData([CURRENT_USER_KEY], user);
      navigate("/", { replace: true });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation<void, ApiError, void>({
    mutationFn: () => logout(),
    onSuccess: () => {
      queryClient.clear();
      navigate("/login", { replace: true });
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to log out. Please try again.");
    },
  });
}
