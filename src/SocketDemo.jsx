
import React, { useEffect } from "react";
import socket from "../services/socket";

const SocketDemo = () => {

    useEffect(() => {

        // Connect to server
        socket.connect();

        socket.on("connect", () => {
            console.log("Connected to server");
            console.log("Socket ID:", socket.id);
        });

        socket.on("disconnect", () => {
            console.log("Disconnected from server");
        });

        // Cleanup
        return () => {
            socket.off("connect");
            socket.off("disconnect");
            socket.disconnect();
        };

    }, []);

    return (
        <div>
            <h2>Socket.IO Connection Demo</h2>
            <p>Check browser console for connection status.</p>
        </div>
    );
};

export default SocketDemo;
