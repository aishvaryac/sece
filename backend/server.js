const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');
require('./config/cloudinary');

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true
}));
app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/tasks', require('./routes/taskRoutes'));
app.use('/api', require('./routes/uploadRoutes'));
app.use('/ai', require('./routes/aiRoutes'));

app.get('/', (req, res) => res.json({
    success: true,
    message: 'PulseWorks AI Server Running Successfully'
}));

app.get('/api/health', (req, res) => res.json({
    success: true,
    server: 'running',
    mongodb: require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected'
}));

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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`PulseWorks backend running at http://localhost:${PORT}`);
    console.log(`AI endpoint: POST http://localhost:${PORT}/ai/ask`);
    connectDB().catch(err => {
        console.error('MongoDB connection failed; server stays online for AI route testing:', err.message);
    });
});
