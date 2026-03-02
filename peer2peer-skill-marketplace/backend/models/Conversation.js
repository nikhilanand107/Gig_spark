const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
    {
        // Exactly two participants: [learnerId, tutorId]
        participants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true,
            },
        ],
        lastMessage: {
            type: String,
            default: "",
        },
        lastTime: {
            type: Date,
            default: Date.now,
        },
        // unread count keyed by userId string
        unreadCounts: {
            type: Map,
            of: Number,
            default: {},
        },
    },
    { timestamps: true }
);

// Ensure a pair of users has only one conversation
conversationSchema.index({ participants: 1 }, { unique: false });

module.exports = mongoose.model("Conversation", conversationSchema);
