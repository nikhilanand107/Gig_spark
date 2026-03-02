const mongoose = require("mongoose");

let retries = 0;
const MAX_RETRIES = 5;

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        });

        retries = 0;
        console.log(`✅ MongoDB connected: ${conn.connection.host}`);

        mongoose.connection.on("disconnected", () => {
            console.warn("⚠️  MongoDB disconnected. Attempting reconnect...");
            reconnect();
        });

        mongoose.connection.on("error", (err) => {
            console.error("❌ MongoDB connection error:", err.message);
        });
    } catch (err) {
        console.error(`❌ MongoDB connection failed (attempt ${retries + 1}/${MAX_RETRIES}):`, err.message);

        if (retries < MAX_RETRIES) {
            retries++;
            const delay = Math.pow(2, retries) * 1000; // exponential back-off
            console.log(`⏳ Retrying in ${delay / 1000}s...`);
            setTimeout(connectDB, delay);
        } else {
            // Keep server running but keep retrying every 30s
            console.warn("⚠️  Max retries reached. Will keep retrying every 30s. Check Atlas IP whitelist.");
            setTimeout(connectDB, 30000);
        }
    }
};

const reconnect = () => {
    if (retries < MAX_RETRIES) {
        retries++;
        setTimeout(connectDB, 3000);
    }
};

module.exports = connectDB;
