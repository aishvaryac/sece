const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        console.log('Connecting to MongoDB...');

        await mongoose.connect(process.env.MONGO_URL, {
            serverSelectionTimeoutMS: 15000
        });

        console.log('MongoDB Connected Successfully!');
    } catch (error) {
        console.error('MongoDB Connection Failed:', error.message);
        throw error;
    }
};

module.exports = connectDB;