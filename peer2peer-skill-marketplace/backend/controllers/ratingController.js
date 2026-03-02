const Rating = require("../models/Rating");
const Session = require("../models/Session");
const User = require("../models/User");

/**
 * @desc   Submit a rating after a completed session
 * @route  POST /api/ratings
 * @access Private (learner of the session)
 */
const submitRating = async (req, res, next) => {
    try {
        const { sessionId, rating, comment, criteria } = req.body;

        if (!sessionId || !rating) {
            return res.status(400).json({ success: false, message: "sessionId and rating are required." });
        }

        const session = await Session.findById(sessionId);
        if (!session) return res.status(404).json({ success: false, message: "Session not found." });

        if (session.status !== "completed") {
            return res.status(400).json({ success: false, message: "You can only rate a completed session." });
        }

        if (session.learner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Only the session learner can submit a rating." });
        }

        if (session.ratingSubmitted) {
            return res.status(409).json({ success: false, message: "Rating already submitted for this session." });
        }

        const newRating = await Rating.create({
            session: sessionId,
            reviewer: req.user._id,
            reviewee: session.tutor,
            rating,
            comment: comment || "",
            criteria: criteria || {},
        });

        // Mark session as rated
        session.ratingSubmitted = true;
        await session.save();

        const populated = await newRating.populate([
            { path: "reviewer", select: "name avatar" },
            { path: "reviewee", select: "name avatar" },
        ]);

        return res.status(201).json({ success: true, message: "Rating submitted.", data: populated });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get all ratings for a tutor
 * @route  GET /api/ratings/tutor/:tutorId
 * @access Public
 */
const getTutorRatings = async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [ratings, total] = await Promise.all([
            Rating.find({ reviewee: req.params.tutorId })
                .populate("reviewer", "name avatar")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Rating.countDocuments({ reviewee: req.params.tutorId }),
        ]);

        return res.json({
            success: true,
            message: "Tutor ratings fetched.",
            data: { ratings, pagination: { total, page: parseInt(page), limit: parseInt(limit) } },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get rating for a specific session
 * @route  GET /api/ratings/session/:sessionId
 * @access Private (participants)
 */
const getSessionRating = async (req, res, next) => {
    try {
        const rating = await Rating.findOne({ session: req.params.sessionId })
            .populate("reviewer", "name avatar")
            .populate("reviewee", "name avatar");

        if (!rating) return res.status(404).json({ success: false, message: "No rating found for this session." });
        return res.json({ success: true, message: "Session rating fetched.", data: rating });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Submit a free review for a tutor (no session required)
 * @route  POST /api/ratings/free
 * @access Private
 */
const submitFreeRating = async (req, res, next) => {
    try {
        const { tutorId, rating, comment } = req.body;

        if (!tutorId || !rating) {
            return res.status(400).json({ success: false, message: "tutorId and rating are required." });
        }

        const tutor = await User.findById(tutorId);
        if (!tutor) return res.status(404).json({ success: false, message: "Tutor not found." });

        // Prevent self-review
        if (req.user._id.toString() === tutorId) {
            return res.status(400).json({ success: false, message: "You cannot review yourself." });
        }

        // Prevent duplicate free reviews from the same reviewer for the same tutor
        const existingReview = await Rating.findOne({
            reviewer: req.user._id,
            reviewee: tutorId,
            session: null,
        });
        if (existingReview) {
            return res.status(409).json({ success: false, message: "You have already submitted a review for this tutor." });
        }

        const newRating = await Rating.create({
            reviewer: req.user._id,
            reviewee: tutorId,
            rating,
            comment: comment || "",
        });

        const populated = await newRating.populate([
            { path: "reviewer", select: "name avatar" },
            { path: "reviewee", select: "name avatar" },
        ]);

        return res.status(201).json({ success: true, message: "Review submitted.", data: populated });
    } catch (err) {
        next(err);
    }
};

module.exports = { submitRating, getTutorRatings, getSessionRating, submitFreeRating };
