import axios from "axios";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json"
  }
});

// Attach JWT token automatically on every request
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("campusmart_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle expired/invalid tokens globally
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("campusmart_token");
      localStorage.removeItem("campusmart_user");
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
