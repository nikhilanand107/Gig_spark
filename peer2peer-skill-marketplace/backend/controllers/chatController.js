const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const User = require("../models/User");

/**
 * @desc   Get all conversations for logged-in user
 * @route  GET /api/chat
 * @access Private
 */
const getConversations = async (req, res, next) => {
    try {
        const userId = req.user._id;

        const convs = await Conversation.find({ participants: userId })
            .populate("participants", "name avatar role")
            .sort({ lastTime: -1 });

        // Shape response: other participant + unread count for current user
        const shaped = convs.map((c) => {
            const other = c.participants.find(
                (p) => p._id.toString() !== userId.toString()
            );
            const unread = c.unreadCounts.get(userId.toString()) || 0;
            return {
                id: c._id,
                participant: {
                    id: other?._id,
                    name: other?.name || "Unknown",
                    avatar: other?.avatar || null,
                    skill: other?.role === "tutor" ? "Tutor" : "Learner",
                    online: false, // real-time status requires WebSocket; placeholder
                },
                lastMessage: c.lastMessage,
                lastTime: c.lastTime,
                unread,
            };
        });

        return res.json({ success: true, data: shaped });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get messages in a conversation
 * @route  GET /api/chat/:convId/messages
 * @access Private (participant only)
 */
const getMessages = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const conv = await Conversation.findById(req.params.convId);

        if (!conv) return res.status(404).json({ success: false, message: "Conversation not found." });

        const isParticipant = conv.participants.some(
            (p) => p.toString() === userId.toString()
        );
        if (!isParticipant) {
            return res.status(403).json({ success: false, message: "Not a participant in this conversation." });
        }

        const { page = 1, limit = 50 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const messages = await Message.find({ conversation: conv._id })
            .populate("sender", "name avatar")
            .sort({ createdAt: 1 })
            .skip(skip)
            .limit(parseInt(limit));

        // Mark messages as read for this user
        await Message.updateMany(
            { conversation: conv._id, sender: { $ne: userId }, read: false },
            { read: true }
        );

        // Reset unread count for this user
        conv.unreadCounts.set(userId.toString(), 0);
        await conv.save();

        return res.json({ success: true, data: messages });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Send a message in a conversation
 * @route  POST /api/chat/:convId/messages
 * @access Private (participant only)
 */
const sendMessage = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ success: false, message: "Message text is required." });
        }

        const conv = await Conversation.findById(req.params.convId);
        if (!conv) return res.status(404).json({ success: false, message: "Conversation not found." });

        const isParticipant = conv.participants.some(
            (p) => p.toString() === userId.toString()
        );
        if (!isParticipant) {
            return res.status(403).json({ success: false, message: "Not a participant in this conversation." });
        }

        const message = await Message.create({
            conversation: conv._id,
            sender: userId,
            text: text.trim(),
        });

        // Update conversation metadata
        conv.lastMessage = text.trim();
        conv.lastTime = new Date();

        // Increment unread count for the OTHER participant
        const otherId = conv.participants
            .find((p) => p.toString() !== userId.toString())
            ?.toString();
        if (otherId) {
            const current = conv.unreadCounts.get(otherId) || 0;
            conv.unreadCounts.set(otherId, current + 1);
        }
        await conv.save();

        const populated = await message.populate("sender", "name avatar");

        return res.status(201).json({ success: true, data: populated });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get or create a 1-on-1 conversation with another user
 * @route  POST /api/chat/conversations
 * @access Private
 */
const getOrCreateConversation = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { participantId } = req.body;

        if (!participantId) {
            return res.status(400).json({ success: false, message: "participantId is required." });
        }

        if (participantId === userId.toString()) {
            return res.status(400).json({ success: false, message: "Cannot chat with yourself." });
        }

        const other = await User.findById(participantId).select("name avatar role");
        if (!other) return res.status(404).json({ success: false, message: "User not found." });

        // ── Restriction: Only allow chat if a confirmed/completed session exists ──
        const Session = require("../models/Session");
        const hasBooking = await Session.findOne({
            $or: [
                { learner: userId, tutor: participantId },
                { learner: participantId, tutor: userId },
            ],
            status: { $in: ["pending", "confirmed", "completed", "rescheduled"] },
        });

        if (!hasBooking && req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Chat is restricted to users with confirmed or completed bookings.",
            });
        }

        // Find existing conversation between these two users
        let conv = await Conversation.findOne({
            participants: { $all: [userId, participantId], $size: 2 },
        });

        if (!conv) {
            conv = await Conversation.create({
                participants: [userId, participantId],
                lastMessage: "",
                unreadCounts: {},
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                id: conv._id,
                participant: {
                    id: other._id,
                    name: other.name,
                    avatar: other.avatar || null,
                    skill: other.role === "tutor" ? "Tutor" : "Learner",
                    online: false,
                },
                lastMessage: conv.lastMessage,
                lastTime: conv.lastTime,
                unread: conv.unreadCounts.get(userId.toString()) || 0,
            },
        });
    } catch (err) {
        next(err);
    }
};

module.exports = { getConversations, getMessages, sendMessage, getOrCreateConversation };
