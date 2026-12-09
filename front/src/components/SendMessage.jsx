import React, { useEffect, useState } from "react";
import socket, { getSocketAuthPayload } from "../services/socket";

export default function SendMessage() {
  const authUser = getSocketAuthPayload();
  const [message, setMessage] = useState("Hello Server!");
  const [connected, setConnected] = useState(socket.connected);
  const [socketId, setSocketId] = useState(socket.id || "");
  const [lastDocId, setLastDocId] = useState("");
  const [response, setResponse] = useState("");
  const [history, setHistory] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handleConnect = () => {
      setConnected(true);
      setSocketId(socket.id || "");
      setError("");
      console.log("[Frontend] Connected to server. Socket ID:", socket.id);
    };
    const handleDisconnect = (reason) => {
      setConnected(false);
      setSocketId("");
      console.log("[Frontend] Disconnected from server:", reason);
    };
    const handleConnectError = (err) => {
      setConnected(false);
      setError(err.message || "Unable to connect to the server.");
      console.error("[Frontend] Socket connection error:", err.message);
    };
    const handleBroadcast = (data) => {
      if (!data?.message) return;
      setHistory((prev) => [
        {
          id: data._id || `${Date.now()}-${Math.random()}`,
          docId: data._id || "",
          userId: data.userId || "",
          sender: data.sender || "",
          senderId: data.socketId || "unknown",
          sent: data.originalMessage || data.message,
          reply: data.message,
          receivedAt: data.receivedAt || new Date().toISOString(),
          isSelf: data.socketId === socket.id,
        },
        ...prev.slice(0, 19),
      ]);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("about:message-broadcast", handleBroadcast);

    if (!socket.connected) socket.connect();
    else handleConnect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("about:message-broadcast", handleBroadcast);
      socket.disconnect();
    };
  }, []);

  const sendMessage = (customText) => {
    const trimmed = (typeof customText === "string" ? customText : message).trim();
    if (!trimmed) {
      setError("Please type a message first.");
      return;
    }
    if (!socket.connected) {
      setError("Not connected. Please wait for the server connection.");
      return;
    }

    setSending(true);
    setError("");
    setResponse("");
    socket.timeout(5000).emit(
      "about:send-message",
      {
        message: trimmed,
        sender: authUser.name || "Guest",
        userId: authUser.userId || null,
      },
      (timeoutError, data) => {
        setSending(false);
        if (timeoutError) {
          setError("Server did not respond within 5 seconds.");
          return;
        }
        if (!data?.success) {
          setError(data?.message || "The server could not process the message.");
          return;
        }
        setResponse(data.message);
        setSocketId(data.socketId || socket.id || "");
        setLastDocId(data._id || "");
        console.log("[Frontend] Server acknowledgement:", data);
      }
    );
  };

  return (
    <section className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-6 text-left shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">Socket.IO Client–Server Demo</h2>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            connected ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
          }`}
        >
          {connected ? "Connected" : "Disconnected"}
        </span>
      </div>

      <p className="mt-2 text-sm text-slate-600">
        Type any message and click the button below to emit a live{" "}
        <code className="rounded bg-blue-100 px-1.5 py-0.5 text-xs font-semibold text-blue-900">
          about:send-message
        </code>{" "}
        event to the Node.js Socket.IO server.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {["Hello Server!", "Ping from About Page", "Socket.IO Live Test"].map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => {
              setMessage(sample);
              sendMessage(sample);
            }}
            disabled={!connected || sending}
            className="rounded-full border border-blue-300 bg-white px-3 py-1 text-xs font-medium text-blue-800 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sample}
          </button>
        ))}
      </div>

      <label htmlFor="socket-message" className="mt-4 block text-sm font-medium text-slate-700">
        Your message
      </label>
      <input
        id="socket-message"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") sendMessage();
        }}
        maxLength={500}
        className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        placeholder="Type a message..."
      />

      <button
        type="button"
        onClick={() => sendMessage()}
        disabled={!connected || sending}
        className="mt-3 rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending ? "Sending..." : "Send Message to Server"}
      </button>

      <div className="mt-4 space-y-2 rounded-lg bg-white p-4 text-sm">
        <p>
          <strong>Client Socket ID:</strong>{" "}
          <span className="break-all font-mono text-xs text-slate-700">
            {socketId || "Waiting for connection..."}
          </span>
        </p>
        {authUser.userId && (
          <p>
            <strong>User _id (ObjectId):</strong>{" "}
            <span className="break-all font-mono text-xs text-slate-700">{authUser.userId}</span>
          </p>
        )}
        {lastDocId && (
          <p>
            <strong>Saved Message _id (ObjectId):</strong>{" "}
            <span className="break-all font-mono text-xs text-slate-700">{lastDocId}</span>
          </p>
        )}
        {response && (
          <p className="text-green-700">
            <strong>Server response:</strong> {response}
          </p>
        )}
        {error && (
          <p className="text-red-700">
            <strong>Status:</strong> {error}
          </p>
        )}
      </div>

      {history.length > 0 && (
        <div className="mt-4 rounded-lg bg-white p-4 text-sm">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Live Message Log</h3>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs text-slate-500 hover:text-slate-700"
            >
              Clear
            </button>
          </div>
          <ul className="max-h-48 space-y-2 overflow-y-auto">
            {history.map((item) => (
              <li key={item.id} className="rounded border border-slate-100 bg-slate-50 p-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{item.isSelf ? "You" : item.sender || `Client ${item.senderId}`}</span>
                  <span>{new Date(item.receivedAt).toLocaleTimeString()}</span>
                </div>
                <p className="mt-1 font-medium text-slate-800">{item.reply}</p>
                <div className="mt-1 flex flex-wrap gap-2 font-mono text-[11px] text-slate-500">
                  <span>socketId: {item.senderId}</span>
                  {item.docId && <span>_id: {item.docId}</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
