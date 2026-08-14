const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/artisan_marketplace';
        
        console.log('Connecting to MongoDB...');
        
        // Try connecting to the specified URI (e.g. localhost or remote Atlas)
        try {
            const conn = await mongoose.connect(uri, {
                serverSelectionTimeoutMS: 3000 // quick timeout (3s) to fallback to in-memory DB if local Mongo is not running
            });
            console.log(`MongoDB Connected: ${conn.connection.host}`);
        } catch (err) {
            console.log('Standard MongoDB connection failed:', err.message);
            
            if (uri.includes('localhost') || uri.includes('127.0.0.1')) {
                console.log('Local MongoDB is not running. Starting in-memory MongoDB server as fallback...');
                
                try {
                    const { MongoMemoryServer } = require('mongodb-memory-server');
                    const mongoMS = await MongoMemoryServer.create();
                    const memUri = mongoMS.getUri();
                    console.log(`In-memory MongoDB Server started at: ${memUri}`);
                    
                    const conn = await mongoose.connect(memUri);
                    console.log(`MongoDB (In-Memory Fallback) Connected: ${conn.connection.host}`);
                } catch (memErr) {
                    console.error('Failed to start/connect to in-memory MongoDB:', memErr.message);
                    throw err; // throw original connection error
                }
            } else {
                throw err;
            }
        }
    } catch (error) {
        console.error(`Database connection critical error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
