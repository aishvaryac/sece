import { io } from "socket.io-client";

const configuredSocketUrl = (import.meta.env.VITE_SOCKET_URL || "").trim();
const configuredApiUrl = (import.meta.env.VITE_API_URL || "").trim();
const socketUrl = (configuredSocketUrl || configuredApiUrl ||
  (import.meta.env.DEV ? "http://localhost:3000" : window.location.origin)
).replace(/\/$/, "");

export function getSocketAuthPayload() {
  const token = localStorage.getItem("token") || "";
  let userId = "";
  let name = "";
  try {
    const raw = localStorage.getItem("user");
    const parsed = raw ? JSON.parse(raw) : null;
    userId = parsed?._id || parsed?.id || "";
    name = parsed?.name || "";
  } catch { /* Ignore malformed local storage data. */ }
  return { token, userId, name };
}

const chatSocket = io(socketUrl, {
  autoConnect: false,
  withCredentials: true,
  transports: ["websocket", "polling"],
  auth: (callback) => callback(getSocketAuthPayload()),
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
  timeout: 20000,
});

export default chatSocket;
