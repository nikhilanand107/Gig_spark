const express = require("express");
const router = express.Router();
const {
    getConversations,
    getMessages,
    sendMessage,
    getOrCreateConversation,
} = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

// All chat routes are private
router.use(protect);

// GET  /api/chat               — list all conversations for current user
router.get("/", getConversations);

// POST /api/chat/conversations — get or create a conversation with a user
router.post("/conversations", getOrCreateConversation);

// GET  /api/chat/:convId/messages  — fetch messages in a conversation
router.get("/:convId/messages", getMessages);

// POST /api/chat/:convId/messages  — send a message
router.post("/:convId/messages", sendMessage);

module.exports = router;
