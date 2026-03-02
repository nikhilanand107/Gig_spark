const express = require("express");
const router = express.Router();
const { submitRating, getTutorRatings, getSessionRating, submitFreeRating } = require("../controllers/ratingController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/ratings  — submit a rating (learner, after session complete)
router.post("/", protect, submitRating);

// GET  /api/ratings/tutor/:tutorId  — all ratings for a tutor (public)
router.get("/tutor/:tutorId", getTutorRatings);

// GET  /api/ratings/session/:sessionId  — rating for a specific session
router.get("/session/:sessionId", protect, getSessionRating);

// POST /api/ratings/free  — submit a review for a tutor (no session required)
router.post("/free", protect, submitFreeRating);

module.exports = router;
