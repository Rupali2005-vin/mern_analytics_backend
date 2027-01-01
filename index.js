
const dns = require("dns");

// DNS configuration
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const transactionRoute = require("./routes/transactionRoute");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test API
app.get("/", (req, res) => {
    res.status(200).send("Backend Server is Running Successfully!");
});

// Connect MongoDB before transaction APIs
app.use("/transactions", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);

        res.status(500).json({
            success: false,
            message: "MongoDB connection failed",
            error: error.message
        });
    }
});

// Transaction routes
app.use("/transactions", transactionRoute);

// Local development
if (require.main === module) {
    const PORT = process.env.PORT || 7055;

    app.listen(PORT, () => {
        console.log(`Server started listening on port ${PORT}`);
    });
}

// Export for Vercel
module.exports = app;
