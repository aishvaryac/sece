const jwt = require('jsonwebtoken');
const handleMessage = require('./message');
const { saveMessage, updateUserSocket, clearUserSocket } = require('./message');

function resolveUserFromHandshake(socket) {
    const token = socket.handshake?.auth?.token;
    const rawUserId = socket.handshake?.auth?.userId;
    const rawName = socket.handshake?.auth?.name;

    let userId = typeof rawUserId === 'string' && rawUserId.trim() ? rawUserId.trim() : null;
    if (typeof token === 'string' && token.trim() && process.env.JWT_SECRET) {
        try {
            const decoded = jwt.verify(token.trim(), process.env.JWT_SECRET);
            if (decoded?.id) {
                userId = String(decoded.id);
            }
        } catch {
            // Ignore expired/invalid handshake token so guest socket still connects
        }
    }

    return {
        userId,
        userName: typeof rawName === 'string' && rawName.trim() ? rawName.trim().slice(0, 60) : ''
    };
}

const chatSocket = (io) => {
    io.on('connection', (socket) => {
        const { userId, userName } = resolveUserFromHandshake(socket);
        socket.data.userId = userId;
        socket.data.userName = userName;

        console.log('[Socket.IO] Client connected | Socket ID:', socket.id, '| User _id:', userId || 'guest');

        if (userId) {
            updateUserSocket(userId, socket.id)
                .then((updatedUser) => {
                    socket.emit('socket:registered', {
                        success: true,
                        socketId: socket.id,
                        userId,
                        name: updatedUser?.name || userName
                    });
                })
                .catch((err) => {
                    console.error('[Socket.IO] Failed to save user socketId:', err.message);
                });
        }

        // Allow client to bind/refresh its MongoDB User _id with current Socket.IO ID
        socket.on('user:register_socket', async (payload, acknowledge) => {
            try {
                const candidateUserId = payload?.userId || socket.data.userId;
                if (!candidateUserId) {
                    if (typeof acknowledge === 'function') {
                        acknowledge({ success: false, message: 'No userId provided', socketId: socket.id });
                    }
                    return;
                }
                socket.data.userId = String(candidateUserId);
                if (typeof payload?.name === 'string' && payload.name.trim()) {
                    socket.data.userName = payload.name.trim().slice(0, 60);
                }
                const updated = await updateUserSocket(candidateUserId, socket.id);
                if (typeof acknowledge === 'function') {
                    acknowledge({
                        success: true,
                        _id: updated?._id ? String(updated._id) : String(candidateUserId),
                        socketId: socket.id,
                        user: updated || null
                    });
                }
            } catch (err) {
                console.error('[Socket.IO] user:register_socket error:', err.message);
                if (typeof acknowledge === 'function') {
                    acknowledge({ success: false, message: 'Failed to register socket ID', socketId: socket.id });
                }
            }
        });

        // Register real-time Chat + MongoDB persistence events (send_message, chat:history, chat:clear)
        handleMessage(io, socket);

        // Keep About page SendMessage demo event working and also persist with _id + socketId
        socket.on('about:send-message', async (payload, acknowledge) => {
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
            const senderName = typeof payload?.sender === 'string' && payload.sender.trim()
                ? payload.sender.trim().slice(0, 60)
                : socket.data.userName || 'Guest';
            const effectiveUserId = payload?.userId || socket.data.userId || null;

            let savedRecord = null;
            try {
                savedRecord = await saveMessage({
                    sender: senderName,
                    userId: effectiveUserId,
                    role: 'user',
                    message,
                    socketId: socket.id,
                    room: 'about'
                });
            } catch (err) {
                console.error('[Socket.IO] Failed to persist about:send-message:', err.message);
            }

            console.log('[Socket.IO] About page message received');
            console.log('[Socket.IO] Client Socket ID:', socket.id);
            console.log('[Socket.IO] Saved _id:', savedRecord?._id || 'none');
            console.log('[Socket.IO] Message:', message);

            const responsePayload = {
                _id: savedRecord?._id || '',
                userId: savedRecord?.userId || effectiveUserId || null,
                sender: senderName,
                socketId: socket.id,
                originalMessage: message,
                message: serverReply,
                receivedAt
            };

            io.emit('about:message-broadcast', responsePayload);

            if (typeof acknowledge === 'function') {
                acknowledge({
                    success: true,
                    ...responsePayload
                });
            }
        });

        socket.on('disconnect', (reason) => {
            console.log('[Socket.IO] Client disconnected:', socket.id, 'Reason:', reason);
            if (socket.data.userId) {
                clearUserSocket(socket.data.userId, socket.id).catch(() => {});
            }
        });
    });
};

module.exports = chatSocket;
