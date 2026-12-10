import { io } from "socket.io-client";
import { getSocketAuthPayload } from "../services/socket";

const configuredSocketUrl = (import.meta.env.VITE_SOCKET_URL || "").trim();
const configuredApiUrl = (import.meta.env.VITE_API_URL || "").trim();
const socketUrl = (configuredSocketUrl || configuredApiUrl ||
  (import.meta.env.DEV ? "http://localhost:3000" : window.location.origin)
).replace(/\/$/, "");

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
