const express = require("express");
const router = express.Router();
const { getNotifications, markRead, markAllRead } = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

// GET  /api/notifications          — get my notifications
router.get("/", protect, getNotifications);

// PATCH /api/notifications/read-all — mark all as read (must come before /:id)
router.patch("/read-all", protect, markAllRead);

// PATCH /api/notifications/:id/read — mark one as read
router.patch("/:id/read", protect, markRead);

module.exports = router;
