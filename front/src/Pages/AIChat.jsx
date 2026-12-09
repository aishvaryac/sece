import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import chatSocket from "../socket/chatSocket";

function getInitialUser() {
  try {
    const raw = localStorage.getItem("user");
    const parsed = raw ? JSON.parse(raw) : null;
    return {
      userId: parsed?._id || parsed?.id || "",
      name: parsed?.name || "User",
    };
  } catch {
    return { userId: "", name: "User" };
  }
}

export default function AIChat() {
  const initialUser = getInitialUser();
  const [sender, setSender] = useState(initialUser.name);
  const [userId] = useState(initialUser.userId);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(chatSocket.connected);
  const [socketId, setSocketId] = useState(chatSocket.id || "");
  const [storageMode, setStorageMode] = useState("");
  const [askAI, setAskAI] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const senderRef = useRef(sender);

  useEffect(() => {
    senderRef.current = sender;
  }, [sender]);

  useEffect(() => {
    const handleConnect = () => {
      setConnected(true);
      setSocketId(chatSocket.id || "");
      setError("");
      if (userId) {
        chatSocket.emit("user:register_socket", { userId, name: senderRef.current });
      }
      chatSocket.emit("chat:history", { room: "general" }, (ack) => {
        if (ack?.storage) setStorageMode(ack.storage);
        if (ack?.socketId) setSocketId(ack.socketId);
      });
    };

    const handleDisconnect = () => {
      setConnected(false);
      setSocketId("");
    };

    const handleConnectError = (err) => {
      setConnected(false);
      setError(err?.message || "Unable to connect to Socket.IO chat server.");
    };

    const handleHistory = (history) => {
      if (Array.isArray(history)) {
        setMessages(history);
      }
    };

    const handleReceive = (data) => {
      if (!data?.message) return;
      setMessages((prev) => {
        if (data._id && prev.some((m) => m._id === data._id)) return prev;
        return [...prev, data];
      });
    };

    const handleAiError = (payload) => {
      if (payload?.message) {
        setError(`AI reply error: ${payload.message}`);
      }
    };

    const handleCleared = () => {
      setMessages([]);
    };

    chatSocket.on("connect", handleConnect);
    chatSocket.on("disconnect", handleDisconnect);
    chatSocket.on("connect_error", handleConnectError);
    chatSocket.on("chat:history", handleHistory);
    chatSocket.on("receive_message", handleReceive);
    chatSocket.on("chat:ai_error", handleAiError);
    chatSocket.on("chat:cleared", handleCleared);

    if (!chatSocket.connected) {
      chatSocket.connect();
    } else {
      handleConnect();
    }

    return () => {
      chatSocket.off("connect", handleConnect);
      chatSocket.off("disconnect", handleDisconnect);
      chatSocket.off("connect_error", handleConnectError);
      chatSocket.off("chat:history", handleHistory);
      chatSocket.off("receive_message", handleReceive);
      chatSocket.off("chat:ai_error", handleAiError);
      chatSocket.off("chat:cleared", handleCleared);
      chatSocket.disconnect();
    };
  }, [userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (event) => {
    if (event) event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || sending) return;
    if (!chatSocket.connected) {
      setError("Not connected to server yet. Please wait a moment.");
      return;
    }

    setSending(true);
    setError("");

    chatSocket.emit(
      "send_message",
      {
        message: trimmed,
        sender: sender.trim() || "User",
        userId: userId || null,
        askAI,
        room: "general",
      },
      (ack) => {
        setSending(false);
        if (!ack?.success) {
          setError(ack?.message || "Failed to send message.");
          return;
        }
        if (ack.storage) setStorageMode(ack.storage);
        if (ack.socketId) setSocketId(ack.socketId);
        setMessage("");
      }
    );
  };

  const handleClearChat = () => {
    if (!chatSocket.connected) return;
    chatSocket.emit("chat:clear", { room: "general" });
  };

  return (
    <main className="min-h-screen bg-blue-50 px-4 py-8">
      <section className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold text-blue-900 sm:text-3xl">
              PulseWorks Real-Time Chat &amp; AI
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Live Socket.IO chat saved to MongoDB with optional OpenRouter AI replies.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                connected ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
              }`}
            >
              {connected ? "Connected" : "Disconnected"}
            </span>
            {storageMode && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                Storage: {storageMode}
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Socket ID: <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">{socketId || "Connecting..."}</code>
            </span>
            {userId && (
              <span>
                User _id: <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">{userId}</code>
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-1.5 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={askAI}
                onChange={(e) => setAskAI(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              AI Auto-Reply
            </label>
            <button
              type="button"
              onClick={handleClearChat}
              disabled={!connected || messages.length === 0}
              className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Clear Chat
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="my-5 h-96 space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4">
          {messages.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500">
              No messages yet. Type a message below to start chatting!
            </p>
          ) : (
            messages.map((msg, index) => {
              const isAI = msg.role === "assistant" || msg.sender === "PulseWorks AI";
              return (
                <div
                  key={msg._id || index}
                  className={`rounded-xl p-3.5 shadow-xs ${
                    isAI
                      ? "border border-yellow-200 bg-yellow-50 text-slate-900"
                      : "border border-blue-200 bg-blue-100 text-slate-900"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="font-bold text-blue-950">{msg.sender || "User"}</span>
                    <span>{msg.time}</span>
                  </div>
                  <div className="prose prose-sm mt-1 max-w-none break-words text-slate-800">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.message}</ReactMarkdown>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-500">
                    {msg._id && (
                      <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono">
                        _id: {msg._id}
                      </span>
                    )}
                    {msg.socketId && (
                      <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono">
                        socketId: {msg.socketId}
                      </span>
                    )}
                    {msg.userId && (
                      <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono">
                        userId: {msg.userId}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={sendMessage} className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="Your name"
              maxLength={40}
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 sm:w-40"
            />
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              maxLength={2000}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
            />
            <button
              type="submit"
              disabled={!connected || sending || !message.trim()}
              className="rounded-lg bg-blue-700 px-6 py-2.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
