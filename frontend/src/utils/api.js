import axios from "axios";

const baseURL = import.meta?.env?.VITE_API_URL || "http://localhost:5003/api";

export const API = axios.create({ baseURL });

API.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem("user");
    if (raw) {
      const user = JSON.parse(raw);
      if (user?.token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    }
  } catch (_) {}
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (error) => {
    const data = error?.response?.data;
    const detail = (typeof data?.error === 'string' && data.error)
      || data?.error?.message
      || data?.error?.error
      || data?.error?.detail
      || null;
    const msg = (data?.message && detail) ? `${data.message}: ${detail}`
      : data?.message || detail || error.message || "Request failed";
    return Promise.reject(new Error(msg));
  }
);
