
import React, { useEffect, useState } from "react";
import socket from "../services/socket";

const SendMessage = () => {

    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        socket.connect();

        const handleConnect = () => {
            setConnected(true);
            console.log("Connected:", socket.id);
        };

        const handleDisconnect = () => {
            setConnected(false);
            console.log("Disconnected from server");
        };

        const handleMessage = (data) => {
            setMessages((prev) => [...prev, data]);
        };

        socket.on("connect", handleConnect);
        socket.on("disconnect", handleDisconnect);
        socket.on("receive_message", handleMessage);

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
            socket.off("receive_message", handleMessage);
            socket.disconnect();
        };
    }, []);

    const sendMessage = () => {
        if (!message.trim() || !socket.connected) return;

        socket.emit("send_message", message);
        setMessage("");
    };

    return (
        <div className="rounded-xl bg-slate-50 p-5">

            <h2 className="text-2xl font-bold text-blue-800">
                Socket.IO Communication
            </h2>

            <p className="mt-2">
                Status: {connected ? "Connected" : "Disconnected"}
            </p>

            <p className="text-sm text-gray-600">
                Socket ID: {socket.id || "Not connected"}
            </p>

            <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter your message"
                className="mt-4 w-full rounded border p-3"
            />

            <button
                onClick={sendMessage}
                disabled={!connected || !message.trim()}
                className="mt-3 rounded bg-blue-600 px-6 py-3 text-white disabled:bg-gray-400"
            >
                Send Message to Server
            </button>

            <div className="mt-5">
                <h3 className="font-bold">Server Responses</h3>

                {messages.map((msg, index) => (
                    <p key={index} className="mt-2 rounded bg-white p-2">
                        {msg}
                    </p>
                ))}
            </div>

        </div>
    );
};

export default SendMessage;
