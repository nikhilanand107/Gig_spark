const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        type: {
            type: String,
            enum: [
                "booking_request",
                "booking_accepted",
                "booking_rejected",
                "session_completion_request",
                "session_completed",
            ],
            required: true,
        },
        session: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Session",
            default: null,
        },
        message: { type: String, default: "" },
        isRead: { type: Boolean, default: false },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
