
const dns = require("dns");

// Fix MongoDB Atlas DNS issue
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Load environment variables
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

// MongoDB Connection
connectDB();

// Test Route
app.get("/", (req, res) => {
    res.send("Backend Server is Running Successfully!");
});

// Server
const PORT = process.env.PORT || 7055;

app.listen(PORT, () => {
    console.log(`Server started listening on port ${PORT}`);
});
