import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const message = !error.response
      ? "Unable to connect to the server. Check your server connection."
      : error.response.data?.message ||
        `Request failed with status ${error.response.status}`;

    const status = error.response?.status;
    const authMessage = (error.response?.data?.message || "").toLowerCase();

    // Handle expired or invalid authentication
    if (
      status === 401 &&
      localStorage.getItem("token") &&
      (authMessage.includes("token") || authMessage.includes("unauthorized"))
    ) {
      let user = null;

      try {
        user = JSON.parse(localStorage.getItem("user"));
      } catch {
        user = null;
      }

      const loginPath =
        user?.role === "admin" ? "/admin/login" : "/employee/login";

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (window.location.pathname !== loginPath) {
        window.location.href = loginPath;
      }

      return Promise.reject(error);
    }

    // Display global error notification
    window.dispatchEvent(
      new CustomEvent("app:toast", {
        detail: {
          message,
          type: "error",
        },
      }),
    );

    return Promise.reject(error);
  },
);

export default api;
