const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            maxlength: [80, "Name cannot exceed 80 characters"],
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password must be at least 6 characters"],
            select: false, // never returned in queries by default
        },
        role: {
            type: String,
            enum: ["learner", "tutor", "admin"],
            default: "learner",
        },
        // ── Profile ──────────────────────────────────────────────────────
        avatar: { type: String, default: "" },
        bio: { type: String, maxlength: [500, "Bio cannot exceed 500 characters"], default: "" },
        location: { type: String, default: "" },
        // ── Tutor-specific ───────────────────────────────────────────────
        skills: [{ type: String, trim: true }],
        hourlyRate: { type: Number, default: 0 },
        experience: { type: String, default: "" },
        education: { type: String, default: "" },
        languages: [{ type: String }],
        // ── Ratings ──────────────────────────────────────────────────────
        averageRating: { type: Number, default: 0, min: 0, max: 5 },
        ratingCount: { type: Number, default: 0 },
        // ── AI quality score ─────────────────────────────────────────────
        tqsScore: { type: Number, default: null }, // Tutor Quality Score from AI
        tqsUpdatedAt: { type: Date, default: null },
        // ── Auth ─────────────────────────────────────────────────────────
        isEmailVerified: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        refreshToken: { type: String, select: false },
        // ── Stats ────────────────────────────────────────────────────────
        totalSessions: { type: Number, default: 0 },
        totalEarnings: { type: Number, default: 0 }, // tutors only
    },
    { timestamps: true }
);

// ── Hash password before saving ────────────────────────────────────────────────
userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// ── Instance method: compare passwords ─────────────────────────────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

// ── Index for tutor searches ───────────────────────────────────────────────────
userSchema.index({ role: 1, skills: 1 });
userSchema.index({ averageRating: -1 });
userSchema.index({ tqsScore: -1 });

module.exports = mongoose.model("User", userSchema);
