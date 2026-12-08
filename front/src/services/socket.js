import { io } from "socket.io-client";

const socketUrl =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.DEV ? "http://localhost:3000" : window.location.origin);

export function getSocketAuthPayload() {
  const token = localStorage.getItem("token") || "";
  let userId = "";
  let name = "";
  try {
    const raw = localStorage.getItem("user");
    const parsed = raw ? JSON.parse(raw) : null;
    userId = parsed?._id || parsed?.id || "";
    name = parsed?.name || "";
  } catch {
    // ignore invalid JSON
  }
  return { token, userId, name };
}

const socket = io(socketUrl, {
  autoConnect: false,
  withCredentials: true,
  transports: ["websocket", "polling"],
  auth: (cb) => {
    cb(getSocketAuthPayload());
  },
});

export default socket;
