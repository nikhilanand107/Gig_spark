const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
    {
        learner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Learner reference is required"],
        },
        tutor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Tutor reference is required"],
        },
        skill: {
            type: String,
            required: [true, "Skill is required"],
            trim: true,
        },
        title: { type: String, trim: true, default: "" },
        description: { type: String, default: "" },
        // ── Scheduling ─────────────────────────────────────────────────────────
        scheduledAt: {
            type: Date,
            required: [true, "Session date/time is required"],
        },
        duration: {
            type: Number, // minutes
            required: [true, "Duration is required"],
            min: [15, "Minimum session duration is 15 minutes"],
        },
        // ── Pricing ────────────────────────────────────────────────────────────
        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [0, "Price cannot be negative"],
        },
        currency: { type: String, default: "INR" },
        // ── Status ─────────────────────────────────────────────────────────────
        status: {
            type: String,
            enum: ["pending", "confirmed", "completed", "cancelled", "rescheduled"],
            default: "pending",
        },
        cancelReason: { type: String, default: "" },
        cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        // ── Payment ────────────────────────────────────────────────────────────
        paymentStatus: {
            type: String,
            enum: ["unpaid", "paid", "refunded", "failed"],
            default: "unpaid",
        },
        paymentId: { type: String, default: "" },           // Razorpay payment_id / Stripe pi_xxx
        paymentOrderId: { type: String, default: "" },      // Razorpay order_id
        paymentGateway: {
            type: String,
            enum: ["razorpay", "stripe", ""],
            default: "",
        },
        // ── Meeting ────────────────────────────────────────────────────────────
        meetingLink: { type: String, default: "" },
        notes: { type: String, default: "" },
        // ── Rating flag ────────────────────────────────────────────────────────
        ratingSubmitted: { type: Boolean, default: false },
        // ── Completion Flow ─────────────────────────────────────────────────────
        completionRequested: { type: Boolean, default: false },
        completionRequestedAt: { type: Date },
    },
    { timestamps: true }
);

// ── Indexes ─────────────────────────────────────────────────────────────────────
sessionSchema.index({ learner: 1, status: 1 });
sessionSchema.index({ tutor: 1, status: 1 });
sessionSchema.index({ scheduledAt: 1 });

module.exports = mongoose.model("Session", sessionSchema);
