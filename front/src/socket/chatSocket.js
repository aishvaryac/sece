import { io } from "socket.io-client";
import { getSocketAuthPayload } from "../services/socket";

const socketUrl =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.DEV ? "http://localhost:3000" : window.location.origin);

const chatSocket = io(socketUrl, {
  autoConnect: false,
  withCredentials: true,
  transports: ["websocket", "polling"],
  auth: (cb) => {
    cb(getSocketAuthPayload());
  },
});

export default chatSocket;
