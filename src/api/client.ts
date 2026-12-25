import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  headers: { "Content-Type": "application/json" },
});

// Keep token handling in one place so all API calls use the same auth contract.
apiClient.interceptors.request.use((config) => {
  const savedSession = localStorage.getItem("taskmanager.session");
  if (savedSession) {
    try {
      const session = JSON.parse(savedSession) as { token?: string };
      if (session.token) {
        config.headers.Authorization = `Bearer ${session.token}`;
      }
    } catch {
      localStorage.removeItem("taskmanager.session");
      window.dispatchEvent(new CustomEvent("auth:expired"));
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !String(error.config?.url).includes("/auth/login")
    ) {
      window.dispatchEvent(new CustomEvent("auth:expired"));
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data?.error || "The request could not be completed.";
  }
  return "The request could not be completed.";
}

export default apiClient;
