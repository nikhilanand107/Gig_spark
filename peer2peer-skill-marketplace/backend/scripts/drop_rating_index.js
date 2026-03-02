/**
 * One-time migration: drop the stale unique sparse index on ratings.session
 * that blocks multiple free reviews (session: null).
 *
 * Run once: node scripts/drop_rating_index.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const db = mongoose.connection.db;
    const collection = db.collection("ratings");

    const indexes = await collection.indexes();
    console.log("Current indexes:", indexes.map((i) => i.name));

    // Try dropping the old unique sparse index if it exists
    try {
        await collection.dropIndex("session_1");
        console.log("✅ Dropped index: session_1");
    } catch (e) {
        if (e.code === 27) {
            console.log("ℹ️  Index session_1 does not exist — nothing to drop.");
        } else {
            throw e;
        }
    }

    console.log("✅ Done. You can now restart the backend.");
    await mongoose.disconnect();
}

main().catch((err) => {
    console.error("❌ Error:", err.message);
    process.exit(1);
});
