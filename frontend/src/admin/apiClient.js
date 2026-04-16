import axios from "axios";

// Your backend's URL
const API_BASE_URL = "http://localhost:8000"; // Or your production URL

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor to add the JWT token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle 401 Unauthorized errors (e.g., token expired)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token is invalid or expired
      localStorage.removeItem("adminToken");
      localStorage.removeItem("isAdminAuthenticated");
      // Redirect to login, preserving the page they were on
      window.location.href = `/admin/login?redirect=${window.location.pathname}`;
    }
    return Promise.reject(error);
  }
);

export default apiClient;
