
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            return;
        }

        if (!process.env.MONGO_URL) {
            throw new Error("MONGO_URL is missing");
        }

        await mongoose.connect(process.env.MONGO_URL);

        console.log("MongoDB connected successfully");

    } catch (error) {
        console.error("MongoDB connection error:", error.message);
        throw error;
    }
};

module.exports = connectDB;
