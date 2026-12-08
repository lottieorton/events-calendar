const API_URL = import.meta.env.VITE_API_URL;

export const apiFetch = (path: string, init: RequestInit = {}) => {
  return fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
  });
};
