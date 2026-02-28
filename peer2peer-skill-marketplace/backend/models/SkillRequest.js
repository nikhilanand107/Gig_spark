const mongoose = require("mongoose");

const proposalSchema = new mongoose.Schema(
    {
        tutor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        message: { type: String, required: true, maxlength: [1000, "Message too long"] },
        price: { type: Number, required: true, min: 0 },
        status: {
            type: String,
            enum: ["pending", "accepted", "rejected"],
            default: "pending",
        },
    },
    { timestamps: true }
);

const skillRequestSchema = new mongoose.Schema(
    {
        learner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Learner reference is required"],
        },
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            maxlength: [150, "Title cannot exceed 150 characters"],
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            maxlength: [2000, "Description too long"],
        },
        skill: {
            type: String,
            required: [true, "Skill is required"],
            trim: true,
        },
        tags: [{ type: String, trim: true }],
        // ── Budget ──────────────────────────────────────────────────────────────
        budgetMin: { type: Number, default: 0, min: 0 },
        budgetMax: { type: Number, default: 0, min: 0 },
        currency: { type: String, default: "INR" },
        // ── Scheduling preference ───────────────────────────────────────────────
        preferredAt: { type: Date, default: null },
        duration: { type: Number, default: 60 }, // minutes
        // ── Status ──────────────────────────────────────────────────────────────
        status: {
            type: String,
            enum: ["open", "in-progress", "closed", "cancelled"],
            default: "open",
        },
        // ── Proposals from tutors ───────────────────────────────────────────────
        proposals: [proposalSchema],
        // ── Accepted proposal (quick reference) ────────────────────────────────
        acceptedProposal: {
            type: mongoose.Schema.Types.ObjectId,
            default: null,
        },
    },
    { timestamps: true }
);

// ── Indexes ─────────────────────────────────────────────────────────────────────
skillRequestSchema.index({ skill: 1, status: 1 });
skillRequestSchema.index({ learner: 1 });
skillRequestSchema.index({ createdAt: -1 });

module.exports = mongoose.model("SkillRequest", skillRequestSchema);
