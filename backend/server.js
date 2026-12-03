<<<<<<< HEAD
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
=======
<<<<<<< HEAD

const dns = require('node:dns');
const path = require('node:path');

// =====================================
// 1. DNS CONFIGURATION
// =====================================
dns.setServers(['8.8.8.8', '8.8.4.4']);

// =====================================
// 2. LOAD ENVIRONMENT VARIABLES FIRST
// =====================================
require('dotenv').config({
    path: path.join(__dirname, '.env')
});

console.log('\n========== ENVIRONMENT CHECK ==========');

console.log({
    PORT: process.env.PORT || 3000,
    MONGO_URL: !!process.env.MONGO_URL,
    CLOUDINARY_CLOUD_NAME: !!process.env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: !!process.env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: !!process.env.CLOUDINARY_API_SECRET
});

console.log('=======================================\n');

// =====================================
// 3. IMPORT PACKAGES
// =====================================
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

// =====================================
// 4. IMPORT CONFIGURATION
// =====================================
const connectDB = require('./config/db');
const cloudinary = require('./config/cloudinary');

// =====================================
// 5. INITIALIZE EXPRESS
// =====================================
const app = express();

// =====================================
// 6. MIDDLEWARE
// =====================================
app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));

app.use(helmet());

app.use(express.json({ limit: '10mb' }));

app.use(express.urlencoded({
    extended: true,
    limit: '10mb'
}));

// =====================================
// 7. CLOUDINARY CONFIGURATION CHECK
// =====================================
const cloudinaryReady =
    Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
    Boolean(process.env.CLOUDINARY_API_KEY) &&
    Boolean(process.env.CLOUDINARY_API_SECRET);

if (!cloudinaryReady) {
    console.error('Cloudinary credentials are missing!');
} else {
    console.log('Cloudinary credentials loaded successfully!');
}

// =====================================
// 8. API ROUTES
// =====================================
app.use('/api', require('./routes/uploadRoutes'));

app.use('/tasks', require('./routes/taskRoutes'));

// =====================================
// 9. SERVER TEST ROUTE
// =====================================
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'PulseWorks AI Server Running Successfully'
    });
});

// =====================================
// 10. API TEST ROUTE
// =====================================
app.get('/api', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'GET API Working Successfully',
        cloudinary: cloudinaryReady ? 'Connected configuration' : 'Missing credentials'
    });
});

// =====================================
// 11. 404 HANDLER
// =====================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route Not Found',
        requestedURL: req.originalUrl
    });
});

// =====================================
// 12. GLOBAL ERROR HANDLER
// =====================================
app.use((err, req, res, next) => {
    console.error('========== SERVER ERROR ==========');
    console.error(err.stack || err.message);
    console.error('==================================');

>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });
});

<<<<<<< HEAD
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`PulseWorks backend running at http://localhost:${PORT}`);
    console.log(`AI endpoint: POST http://localhost:${PORT}/ai/ask`);
    connectDB().catch(err => {
        console.error('MongoDB connection failed; server stays online for AI route testing:', err.message);
    });
});
=======
// =====================================
// 13. START SERVER
// =====================================
const startServer = async () => {
    try {

        console.log('Connecting to MongoDB...');

        await connectDB();

        console.log('MongoDB Connected Successfully!');

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, () => {

            console.log('\n================================');
            console.log('   PULSEWORKS AI BACKEND');
            console.log('================================');
            console.log(`Server running: http://localhost:${PORT}`);
            console.log(`API URL: http://localhost:${PORT}/api`);
            console.log(`Cloudinary: ${cloudinaryReady ? 'READY' : 'NOT CONFIGURED'}`);
            console.log('================================\n');

        });

    } catch (error) {

        console.error('Server startup failed:', error.message);

        process.exit(1);
    }
};

startServer();
=======
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

app.use(express.json());

// MongoDB Connection
async function connectDB() {
    try {
        console.log("Connecting to MongoDB...");

        await mongoose.connect(process.env.MONGO_URL);

        console.log("MongoDB Connected Successfully");

    } catch (error) {
        console.log("MongoDB Connection Failed:", error.message);
    }
}

connectDB();

// Test Route
app.get('/', (req, res) => {
    res.send("Server Running Successfully");
});

// Server
app.listen(3000, () => {
    console.log("Server running on 3000");
});
>>>>>>> 8c496f6dd7c3c0ef5926e039d249209ab34b33a7
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
