<<<<<<< HEAD
=======

>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const helmet = require('helmet');

<<<<<<< HEAD
dotenv.config({
    path: path.join(__dirname, '.env')
});

const app = express();

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// IMPORT ROUTES
const aiRoutes = require('./routes/aiRoutes');
const taskRoutes = require('./routes/taskRoutes');

// HOME
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'PulseWorks AI Server Running'
    });
});

// TEST API
app.get('/api', (req, res) => {
    res.send('API Working Successfully');
});

// AI ROUTE
app.use('/ai', aiRoutes);

// TASK ROUTE
app.use('/tasks', taskRoutes);

// 404 HANDLER
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route Not Found',
        requestedURL: req.originalUrl
    });
});

// SERVER START
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('PulseWorks Server Started');
    console.log(`Server running on port ${PORT}`);
    console.log(`AI API: http://localhost:${PORT}/ai/ask`);

    // DATABASE CONNECT
    const connectDB = require('./config/db');

    connectDB().catch(error => {
        console.error('MongoDB Error:', error.message);
    });
});
=======
// LOAD ENVIRONMENT VARIABLES
const envResult = dotenv.config({
    path: path.join(__dirname, '.env')
});

console.log('ENV FILE:', envResult.error ? 'NOT LOADED' : 'LOADED');
console.log('MONGO_URL EXISTS:', Boolean(process.env.MONGO_URL));

// IMPORT DATABASE
const connectDB = require('./config/db');

// IMPORT MIDDLEWARE
const errorHandler = require('./middleware/errorMiddleware');

// IMPORT ROUTES
const taskRoutes = require('./routes/taskRoutes');

// INITIALIZE EXPRESS
const app = express();

// SECURITY MIDDLEWARE
app.use(helmet());

// BODY PARSING
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// TASK ROUTES
app.use('/tasks', taskRoutes);

// HOME ROUTE
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'PulseWorks AI Server Running Successfully!'
    });
});

// API TEST
app.get('/api', (req, res) => {
    res.status(200).send('GET API Working Successfully!');
});

// ERROR HANDLER
app.use(errorHandler);

// START SERVER
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, () => {
            console.log('PulseWorks AI Backend Started');
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
