const mongoose = require("mongoose");

const demoVideoSchema = new mongoose.Schema(
    {
        tutor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Tutor reference is required"],
        },
        title: {
            type: String,
            required: [true, "Video title is required"],
            trim: true,
            maxlength: [120, "Title cannot exceed 120 characters"],
        },
        description: {
            type: String,
            maxlength: [600, "Description cannot exceed 600 characters"],
            default: "",
        },
        skill: { type: String, trim: true, default: "" },
        // ── Cloudinary fields ─────────────────────────────────────────────────
        cloudinaryUrl: { type: String, required: true },
        publicId: { type: String, required: true },       // Cloudinary public_id for deletion
        thumbnailUrl: { type: String, default: "" },       // eager thumbnail
        duration: { type: Number, default: 0 },            // seconds (from Cloudinary)
        fileSize: { type: Number, default: 0 },            // bytes
        format: { type: String, default: "mp4" },
        // ── Processing ────────────────────────────────────────────────────────
        processingStatus: {
            type: String,
            enum: ["pending", "processing", "done", "failed"],
            default: "done",
        },
        processingError: { type: String, default: "" },
        // ── AI: TQS trigger ───────────────────────────────────────────────────
        tqsTriggered: { type: Boolean, default: false },
        tqsTriggeredAt: { type: Date, default: null },
        // ── Visibility ────────────────────────────────────────────────────────
        isPublic: { type: Boolean, default: true },
        views: { type: Number, default: 0 },
    },
    { timestamps: true }
);

// ── Indexes ──────────────────────────────────────────────────────────────────
demoVideoSchema.index({ tutor: 1 });
demoVideoSchema.index({ isPublic: 1, createdAt: -1 });

module.exports = mongoose.model("DemoVideo", demoVideoSchema);
