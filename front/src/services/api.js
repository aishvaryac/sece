import axios from "axios";

const API = axios.create({
<<<<<<< HEAD
  baseURL: "http://localhost:3000",
  headers: { "Content-Type": "application/json" },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
=======
    baseURL: "http://localhost:3000",
    headers: {
        "Content-Type": "application/json"
    }
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
});

export default API;
