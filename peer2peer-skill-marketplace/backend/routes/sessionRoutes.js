const express = require("express");
const router = express.Router();
const {
    bookSession,
    getMySessions,
    getSessionById,
    updateSessionStatus,
    cancelSession,
    requestSessionCompletion,
    confirmSessionCompletion,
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
router.delete("/id", protect, cancelSession);

// PATCH /api/sessions/:id/request-completion — tutor flags session as done
router.patch("/:id/request-completion", protect, requestSessionCompletion);

// PATCH /api/sessions/:id/confirm-completion — learner confirms session as done
router.patch("/:id/confirm-completion", protect, confirmSessionCompletion);

module.exports = router;
