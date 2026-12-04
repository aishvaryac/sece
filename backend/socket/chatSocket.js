const handleMessage = require('./message');

const chatSocket = (io) => {
    io.on('connection', (socket) => {
        console.log('[Socket.IO] Client connected | Socket ID:', socket.id);

        // Register real-time Chat + MongoDB persistence events (send_message, chat:history, chat:clear)
        handleMessage(io, socket);

        // Keep About page SendMessage demo event working
        socket.on('about:send-message', (payload, acknowledge) => {
            const message = typeof payload?.message === 'string'
                ? payload.message.trim().slice(0, 500)
                : '';

            if (!message) {
                if (typeof acknowledge === 'function') {
                    acknowledge({ success: false, message: 'Please enter a message.' });
                }
                return;
            }

            const receivedAt = new Date().toISOString();
            const serverReply = `Server received: ${message}`;

            console.log('[Socket.IO] About page message received');
            console.log('[Socket.IO] Client Socket ID:', socket.id);
            console.log('[Socket.IO] Message:', message);

            io.emit('about:message-broadcast', {
                socketId: socket.id,
                originalMessage: message,
                message: serverReply,
                receivedAt
            });

            if (typeof acknowledge === 'function') {
                acknowledge({
                    success: true,
                    message: serverReply,
                    socketId: socket.id,
                    receivedAt
                });
            }
        });

        socket.on('disconnect', (reason) => {
            console.log('[Socket.IO] Client disconnected:', socket.id, 'Reason:', reason);
        });
    });
};

module.exports = chatSocket;
