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

// POST  /api/sessions/book — book a session
router.post("/book", protect, bookSession);

// GET   /api/sessions/my — get sessions for current user
router.get("/my", protect, getMySessions);

// GET   /api/sessions/:id  — get single session
router.get("/:id", protect, getSessionById);

// PATCH /api/sessions/:id/status  — update status (confirm/complete/cancel)
router.patch("/:id/status", protect, updateSessionStatus);

// DELETE /api/sessions/:id  — cancel session
router.delete("/:id", protect, cancelSession);

module.exports = router;
