const express = require("express");
const router = express.Router();
const {
    listTutors,
    getTutorProfile,
    updateTutorProfile,
    uploadDemoVideo,
    deleteDemoVideo,
    computeTQS,
} = require("../controllers/tutorController");
const { protect, restrictTo } = require("../middleware/authMiddleware");
const { uploadVideo } = require("../config/cloudStorage");

// GET  /api/tutors  — browse tutors (public)
router.get("/", listTutors);

// GET  /api/tutors/:id  — public tutor profile with videos
router.get("/:id", getTutorProfile);

// PUT  /api/tutors/profile  — update tutor-specific profile fields
router.put("/profile", protect, restrictTo("tutor"), updateTutorProfile);

// POST /api/tutors/demo-video  — upload a demo video
router.post(
    "/demo-video",
    protect,
    restrictTo("tutor"),
    uploadVideo.single("video"),
    uploadDemoVideo
);

// DELETE /api/tutors/demo-video/:videoId  — remove a demo video
router.delete("/demo-video/:videoId", protect, restrictTo("tutor"), deleteDemoVideo);

// POST /api/tutors/tqs  — trigger AI TQS computation
router.post("/tqs", protect, restrictTo("tutor"), computeTQS);

module.exports = router;
