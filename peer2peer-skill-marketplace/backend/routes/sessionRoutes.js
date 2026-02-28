const express = require("express");
const router = express.Router();
const {
    bookSession,
    getMySessions,
    getSessionById,
    updateSessionStatus,
    cancelSession,
} = require("../controllers/sessionController");
const { protect } = require("../middleware/authMiddleware");

// POST  /api/sessions  — book a session
router.post("/", protect, bookSession);

// GET   /api/sessions  — get sessions for current user
router.get("/", protect, getMySessions);

// GET   /api/sessions/:id  — get single session
router.get("/:id", protect, getSessionById);

// PATCH /api/sessions/:id/status  — update status (confirm/complete/cancel)
router.patch("/:id/status", protect, updateSessionStatus);

// DELETE /api/sessions/:id  — cancel session
router.delete("/:id", protect, cancelSession);

module.exports = router;
