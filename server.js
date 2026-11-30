
const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const helmet = require('helmet');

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
