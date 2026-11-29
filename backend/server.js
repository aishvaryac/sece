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