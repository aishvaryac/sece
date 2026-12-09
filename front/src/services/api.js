import axios from "axios";

const configuredApiUrl = (import.meta.env.VITE_API_URL || "").trim();
const fallbackApiUrl = import.meta.env.DEV
  ? "http://localhost:3000"
  : window.location.origin;

export const API_BASE_URL = (configuredApiUrl || fallbackApiUrl).replace(/\/$/, "");

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default API;
