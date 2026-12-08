const mongoose = require('mongoose');
const Message = require('../models/Message');
const User = require('../models/User');
const openrouter = require('../config/openrouter');
const { readStore, writeStore, generateId } = require('../utils/localStore');

const isDbConnected = () => mongoose.connection.readyState === 1;

function formatMessageDoc(doc) {
    return {
        _id: doc._id ? doc._id.toString() : '',
        sender: doc.sender,
        userId: doc.userId ? doc.userId.toString() : null,
        role: doc.role,
        message: doc.message,
        socketId: doc.socketId || '',
        room: doc.room,
        time: doc.time,
        createdAt: doc.createdAt
    };
}

async function updateUserSocket(userId, socketId) {
    if (!userId) return null;
    const cleanId = String(userId).trim();
    const cleanSocketId = typeof socketId === 'string' ? socketId.trim().slice(0, 128) : '';

    if (isDbConnected()) {
        if (!mongoose.Types.ObjectId.isValid(cleanId)) return null;
        const updated = await User.findByIdAndUpdate(
            cleanId,
            {
                $set: {
                    socketId: cleanSocketId,
                    lastSocketConnectedAt: cleanSocketId ? new Date() : null
                }
            },
            { new: true }
        ).select('-password');
        return updated;
    }

    const store = readStore();
    const idx = store.users.findIndex((u) => String(u._id) === cleanId);
    if (idx === -1) return null;
    store.users[idx] = {
        ...store.users[idx],
        socketId: cleanSocketId,
        lastSocketConnectedAt: cleanSocketId ? new Date().toISOString() : null,
        updatedAt: new Date().toISOString()
    };
    writeStore(store);
    const { password, ...safeUser } = store.users[idx];
    return safeUser;
}

async function clearUserSocket(userId, expectedSocketId) {
    if (!userId || !expectedSocketId) return;
    const cleanId = String(userId).trim();

    if (isDbConnected()) {
        if (!mongoose.Types.ObjectId.isValid(cleanId)) return;
        await User.findOneAndUpdate(
            { _id: cleanId, socketId: expectedSocketId },
            { $set: { socketId: '' } }
        );
        return;
    }

    const store = readStore();
    const idx = store.users.findIndex((u) => String(u._id) === cleanId && u.socketId === expectedSocketId);
    if (idx !== -1) {
        store.users[idx].socketId = '';
        store.users[idx].updatedAt = new Date().toISOString();
        writeStore(store);
    }
}

async function saveMessage({ sender = 'User', userId = null, role = 'user', message, socketId = '', room = 'general' }) {
    const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 2000) : '';
    const cleanSender = typeof sender === 'string' && sender.trim() ? sender.trim().slice(0, 60) : 'User';
    const cleanSocketId = typeof socketId === 'string' ? socketId.trim().slice(0, 128) : '';
    const validObjectId = userId && mongoose.Types.ObjectId.isValid(String(userId)) ? String(userId) : null;
    const time = new Date().toLocaleTimeString();

    if (!cleanMessage) return null;

    if (isDbConnected()) {
        const doc = await Message.create({
            sender: cleanSender,
            userId: validObjectId,
            role,
            message: cleanMessage,
            socketId: cleanSocketId,
            room,
            time
        });
        return formatMessageDoc(doc);
    }

    const store = readStore();
    const record = {
        _id: generateId(),
        sender: cleanSender,
        userId: userId ? String(userId) : null,
        role,
        message: cleanMessage,
        socketId: cleanSocketId,
        room,
        time,
        createdAt: new Date().toISOString()
    };
    store.messages.push(record);
    if (store.messages.length > 200) {
        store.messages = store.messages.slice(-200);
    }
    writeStore(store);
    return record;
}

async function getRecentMessages(room = 'general', limit = 50) {
    if (isDbConnected()) {
        const docs = await Message.find({ room })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();
        return docs.reverse().map(formatMessageDoc);
    }

    const store = readStore();
    return store.messages
        .filter((m) => (m.room || 'general') === room)
        .slice(-limit);
}

async function clearMessages(room = 'general') {
    if (isDbConnected()) {
        await Message.deleteMany({ room });
        return;
    }
    const store = readStore();
    store.messages = store.messages.filter((m) => (m.room || 'general') !== room);
    writeStore(store);
}

const handleMessage = (io, socket) => {
    // Send existing saved chat history when client requests or joins
    socket.on('chat:history', async (payload, acknowledge) => {
        try {
            const room = typeof payload?.room === 'string' && payload.room.trim()
                ? payload.room.trim().slice(0, 40)
                : 'general';
            const history = await getRecentMessages(room, 50);
            socket.emit('chat:history', history);
            if (typeof acknowledge === 'function') {
                acknowledge({
                    success: true,
                    count: history.length,
                    socketId: socket.id,
                    storage: isDbConnected() ? 'mongodb' : 'local-fallback'
                });
            }
        } catch (error) {
            console.error('[Socket.IO] chat:history error:', error.message);
            if (typeof acknowledge === 'function') {
                acknowledge({ success: false, message: 'Failed to load chat history.' });
            }
        }
    });

    // Save incoming message to MongoDB and broadcast to all connected clients
    socket.on('send_message', async (data, acknowledge) => {
        try {
            const text = typeof data?.message === 'string' ? data.message.trim() : '';
            if (!text) {
                if (typeof acknowledge === 'function') {
                    acknowledge({ success: false, message: 'Message cannot be empty.' });
                }
                return;
            }

            const room = typeof data?.room === 'string' && data.room.trim()
                ? data.room.trim().slice(0, 40)
                : 'general';

            const effectiveUserId = data?.userId || socket.data?.userId || null;

            console.log('[Socket.IO] Chat message received:', text, '| Socket ID:', socket.id, '| User _id:', effectiveUserId || 'guest');

            if (effectiveUserId) {
                updateUserSocket(effectiveUserId, socket.id).catch((err) => {
                    console.error('[Socket.IO] Failed updating user socketId:', err.message);
                });
            }

            const savedUserMsg = await saveMessage({
                sender: data?.sender || socket.data?.userName || 'User',
                userId: effectiveUserId,
                role: 'user',
                message: text,
                socketId: socket.id,
                room
            });

            io.emit('receive_message', savedUserMsg);

            if (typeof acknowledge === 'function') {
                acknowledge({
                    success: true,
                    data: savedUserMsg,
                    socketId: socket.id,
                    storage: isDbConnected() ? 'mongodb' : 'local-fallback'
                });
            }

            // Optional AI reply inside real-time chat when askAI is enabled
            if (data?.askAI && process.env.OPENROUTER_API_KEY) {
                try {
                    const completion = await openrouter.chat.completions.create({
                        model: process.env.OPENROUTER_MODEL || 'nvidia/nemotron-3-ultra-550b-a55b:free',
                        messages: [{ role: 'user', content: text }],
                        max_tokens: 600
                    });
                    const aiText = completion.choices?.[0]?.message?.content?.trim();
                    if (aiText) {
                        const savedAiMsg = await saveMessage({
                            sender: 'PulseWorks AI',
                            userId: effectiveUserId,
                            role: 'assistant',
                            message: aiText,
                            socketId: `server-ai (${socket.id})`,
                            room
                        });
                        io.emit('receive_message', savedAiMsg);
                    }
                } catch (aiErr) {
                    console.error('[Socket.IO] AI reply failed:', aiErr.message);
                    socket.emit('chat:ai_error', {
                        message: aiErr.message || 'OpenRouter AI reply failed.'
                    });
                }
            }
        } catch (error) {
            console.error('[Socket.IO] send_message error:', error.message);
            if (typeof acknowledge === 'function') {
                acknowledge({ success: false, message: 'Failed to save message.' });
            }
        }
    });

    // Clear saved chat messages
    socket.on('chat:clear', async (payload, acknowledge) => {
        try {
            const room = typeof payload?.room === 'string' && payload.room.trim()
                ? payload.room.trim().slice(0, 40)
                : 'general';
            await clearMessages(room);
            io.emit('chat:cleared', { room });
            if (typeof acknowledge === 'function') {
                acknowledge({ success: true });
            }
        } catch (error) {
            console.error('[Socket.IO] chat:clear error:', error.message);
            if (typeof acknowledge === 'function') {
                acknowledge({ success: false, message: 'Failed to clear chat.' });
            }
        }
    });
};

module.exports = handleMessage;
module.exports.saveMessage = saveMessage;
module.exports.getRecentMessages = getRecentMessages;
module.exports.clearMessages = clearMessages;
module.exports.updateUserSocket = updateUserSocket;
module.exports.clearUserSocket = clearUserSocket;
