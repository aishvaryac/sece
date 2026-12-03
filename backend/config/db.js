const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URL) {
            throw new Error('MONGO_URL is missing in .env');
        }

<<<<<<< HEAD
        console.log('Connecting to MongoDB...');

        await mongoose.connect(process.env.MONGO_URL, {
            serverSelectionTimeoutMS: 10000
        });

        console.log('MongoDB Atlas Connected Successfully!');

    } catch (error) {
        console.error('MongoDB Connection Failed:', error.message);
=======
        await mongoose.connect(process.env.MONGO_URL);

        console.log('MongoDB Atlas Connected Successfully!');
    } catch (error) {
        console.log('MongoDB Connection Failed:', error.message);
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
        throw error;
    }
};

module.exports = connectDB;