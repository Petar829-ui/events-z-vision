// src/axiosConfig.ts
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
});

// Интерсептор за автоматично добавяне на токена
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  return config;
});

// Интерсептор за глобално прихващане на 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // чистим токена и ридирект към login
      localStorage.removeItem("adminToken");
      window.location.href = "/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/login";
    }
    return Promise.reject(error);
  }
);

export default api;
