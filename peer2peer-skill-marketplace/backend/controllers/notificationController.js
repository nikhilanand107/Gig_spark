const Notification = require("../models/Notification");

/**
 * @desc   Get notifications for logged-in user
 * @route  GET /api/notifications
 * @access Private
 */
const getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({ recipient: req.user._id })
            .populate("sender", "name avatar")
            .populate({
                path: "session",
                populate: [
                    { path: "learner", select: "name avatar" },
                    { path: "tutor", select: "name avatar" },
                ],
            })
            .sort({ createdAt: -1 })
            .limit(20);

        const unreadCount = notifications.filter((n) => !n.isRead).length;

        return res.json({ success: true, data: { notifications, unreadCount } });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Mark a single notification as read
 * @route  PATCH /api/notifications/:id/read
 * @access Private
 */
const markRead = async (req, res, next) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, recipient: req.user._id },
            { isRead: true },
            { new: true }
        );
        if (!notification) return res.status(404).json({ success: false, message: "Notification not found." });
        return res.json({ success: true, data: notification });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Mark all notifications as read
 * @route  PATCH /api/notifications/read-all
 * @access Private
 */
const markAllRead = async (req, res, next) => {
    try {
        await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
        return res.json({ success: true, message: "All notifications marked as read." });
    } catch (err) {
        next(err);
    }
};

module.exports = { getNotifications, markRead, markAllRead };
