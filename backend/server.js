const fs = require('node:fs');
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const http = require('node:http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
require('./config/cloudinary');
const { apiLimiter } = require('./middleware/ratelimiter');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

const allowedOrigins = [
    ...String(process.env.CLIENT_URL || '').split(',').map((value) => value.trim()),
    'http://localhost:5173',
    'http://localhost:4173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:4173',
    'http://127.0.0.1:3000'
].filter(Boolean);

const corsOriginCheck = (origin, callback) => {
    // Requests without an Origin header (health checks and server-to-server calls) are allowed.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked origin: ${origin}`));
};

app.set('trust proxy', 1);

app.use(cors({
    origin: corsOriginCheck,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true
}));
app.options(/.*/, cors({ origin: corsOriginCheck, credentials: true }));

const io = new Server(server, {
    cors: {
        origin: corsOriginCheck,
        methods: ['GET', 'POST'],
        credentials: true
    }
});

const chatSocket = require('./socket/chatSocket');
const { getRecentMessages, clearMessages } = require('./socket/message');

app.set('io', io);
chatSocket(io);

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", 'https:', "'unsafe-inline'"],
            fontSrc: ["'self'", 'https:', 'data:'],
            imgSrc: ["'self'", 'data:', 'https:'],
            connectSrc: ["'self'", 'https:', 'http:', 'ws:', 'wss:']
        }
    }
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// API Routes
app.use('/auth', apiLimiter, require('./routes/authRoutes'));
app.use('/tasks', apiLimiter, require('./routes/taskRoutes'));
app.use('/api', apiLimiter, require('./routes/uploadRoutes'));
app.use('/ai', require('./routes/aiRoutes'));

app.get('/api/chat/messages', async (req, res, next) => {
    try {
        const room = typeof req.query.room === 'string' && req.query.room.trim()
            ? req.query.room.trim().slice(0, 40)
            : 'general';
        const messages = await getRecentMessages(room, 50);
        res.json({ success: true, count: messages.length, data: messages });
    } catch (error) {
        next(error);
    }
});

app.delete('/api/chat/messages', async (req, res, next) => {
    try {
        const room = typeof req.query.room === 'string' && req.query.room.trim()
            ? req.query.room.trim().slice(0, 40)
            : 'general';
        await clearMessages(room);
        io.emit('chat:cleared', { room });
        res.json({ success: true, message: 'Chat history cleared' });
    } catch (error) {
        next(error);
    }
});

app.get('/api/health', (req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.json({
        success: true,
        server: 'running',
        mongodb: dbReady ? 'connected' : 'disconnected',
        storageMode: dbReady ? 'mongodb' : 'local-fallback',
        rateLimit: {
            windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
            apiMax: Number(process.env.RATE_LIMIT_MAX) || 60,
            aiMax: Number(process.env.AI_RATE_LIMIT_MAX) || 5
        }
    });
});

// Serve built frontend (front/dist) for unified full-stack live hosting
const frontDistPath = path.resolve(__dirname, '..', 'front', 'dist');
const frontIndexHtml = path.join(frontDistPath, 'index.html');

if (fs.existsSync(frontIndexHtml)) {
    app.use(express.static(frontDistPath));
    app.get(/^(?!\/(auth|tasks|api|ai|socket\.io)(\/|$)).*/, (req, res) => {
        res.sendFile(frontIndexHtml);
    });
} else {
    app.get('/', (req, res) => res.json({
        success: true,
        message: 'PulseWorks AI Server Running Successfully (run npm run build in front/ to serve UI here)'
    }));
}

app.use((req, res) => res.status(404).json({
    success: false,
    message: 'Route Not Found',
    requestedURL: req.originalUrl
}));

app.use((err, req, res, next) => {
    console.error('SERVER ERROR:', err.message);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });
});

server.listen(PORT, () => {
    console.log(`PulseWorks backend listening on port ${PORT}`);
    console.log(`AI endpoint: POST http://localhost:${PORT}/ai/ask`);
    console.log('Socket.IO server ready for frontend connections');
    connectDB().catch(err => {
        console.error('MongoDB connection failed; using local fallback store for auth/tasks:', err.message);
    });
});
