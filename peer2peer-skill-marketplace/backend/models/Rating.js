const mongoose = require("mongoose");
const User = require("./User");

const ratingSchema = new mongoose.Schema(
    {
        session: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Session",
            required: false,
            default: null,
        },
        reviewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Reviewer is required"],
        },
        reviewee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Reviewee is required"],
        },
        rating: {
            type: Number,
            required: [true, "Rating is required"],
            min: [1, "Rating must be at least 1"],
            max: [5, "Rating cannot exceed 5"],
        },
        comment: {
            type: String,
            maxlength: [1000, "Comment cannot exceed 1000 characters"],
            default: "",
        },
        // Additional criteria (optional breakdown)
        criteria: {
            communication: { type: Number, min: 1, max: 5, default: null },
            knowledge: { type: Number, min: 1, max: 5, default: null },
            punctuality: { type: Number, min: 1, max: 5, default: null },
        },
    },
    { timestamps: true }
);

// ── Post-save: recalculate reviewee's average rating ─────────────────────────
ratingSchema.post("save", async function () {
    try {
        const agg = await this.constructor.aggregate([
            { $match: { reviewee: this.reviewee } },
            {
                $group: {
                    _id: "$reviewee",
                    avgRating: { $avg: "$rating" },
                    count: { $sum: 1 },
                },
            },
        ]);

        if (agg.length > 0) {
            await User.findByIdAndUpdate(this.reviewee, {
                averageRating: Math.round(agg[0].avgRating * 10) / 10,
                ratingCount: agg[0].count,
            });
        }
    } catch (err) {
        console.error("Rating post-save hook error:", err.message);
    }
});

// Index on session for fast lookups (non-unique so multiple free reviews work)
ratingSchema.index({ session: 1 }, { sparse: true }); // sparse so null sessions are not indexed
ratingSchema.index({ reviewee: 1 });
// Compound index for the duplicate-review check done at controller level
ratingSchema.index({ reviewer: 1, reviewee: 1, session: 1 });

module.exports = mongoose.model("Rating", ratingSchema);
