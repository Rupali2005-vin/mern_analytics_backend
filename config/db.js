
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            console.log("MongoDB already connected");
            return;
        }

        if (!process.env.MONGO_URL) {
            throw new Error("MONGO_URL is missing in .env file");
        }

        await mongoose.connect(process.env.MONGO_URL, {
            serverSelectionTimeoutMS: 10000
        });

        console.log("================================");
        console.log("MongoDB Atlas Connected Successfully!");
        console.log("Database Name:", mongoose.connection.name);
        console.log("================================");

    } catch (error) {
        console.log("MongoDB Atlas Connection Failed!");
        console.log("Error:", error.message);
        throw error;
    }
};

module.exports = connectDB;
