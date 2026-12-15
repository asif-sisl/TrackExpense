import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    const url = error.config?.url || "";

    const isAuthRequest = url === "/auth/login" || url === "/auth/register";

    const currentToken = localStorage.getItem("token");

    const requestToken = error.config?.headers?.Authorization;

    if (
      status === 401 &&
      !isAuthRequest &&
      currentToken &&
      requestToken === `Bearer ${currentToken}`
    ) {
      localStorage.removeItem("token");

      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return Promise.reject(error);
  },
);

export default api;
