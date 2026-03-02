const Session = require("../models/Session");
const User = require("../models/User");
const { sendEmail, emailTemplates } = require("../utils/sendEmail");

/**
 * @desc   Book a new session
 * @route  POST /api/sessions
 * @access Private (learner)
 */
const bookSession = async (req, res, next) => {
    try {
        // Accept both naming conventions from frontend
        const tutorId = req.body.tutorId;
        const skill = req.body.skill || req.body.topic;
        const scheduledAt = req.body.scheduledAt;
        const duration = req.body.duration;
        const price = req.body.price !== undefined ? req.body.price : req.body.total;
        const currency = req.body.currency;
        const notes = req.body.notes || "";
        const title = req.body.title || req.body.topic || skill;

        // Validate required fields
        const missing = [];
        if (!tutorId) missing.push("tutorId");
        if (!skill) missing.push("skill or topic");
        if (!scheduledAt) missing.push("scheduledAt");
        if (!duration) missing.push("duration");
        if (price === undefined || price === null) missing.push("price or total");

        if (missing.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Missing required fields: ${missing.join(", ")}.`,
            });
        }

        const tutor = await User.findOne({ _id: tutorId, role: "tutor", isActive: true });
        if (!tutor) return res.status(404).json({ success: false, message: "Tutor not found." });

        if (req.user._id.toString() === tutorId) {
            return res.status(400).json({ success: false, message: "You cannot book a session with yourself." });
        }

        const session = await Session.create({
            learner: req.user._id,
            tutor: tutorId,
            skill,
            title: title || skill,
            scheduledAt,
            duration,
            price,
            currency: currency || "INR",
            notes: notes || "",
        });

        const populated = await session.populate([
            { path: "learner", select: "name email avatar" },
            { path: "tutor", select: "name email avatar" },
        ]);

        // Email: notify both parties
        const confirmTmpl = emailTemplates.sessionConfirmed(
            populated.learner.name,
            populated.tutor.name,
            skill,
            scheduledAt
        );
        sendEmail({ to: populated.learner.email, ...confirmTmpl });

        return res.status(201).json({ success: true, message: "Session booked successfully.", data: populated });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get sessions for logged-in user (as learner OR tutor)
 * @route  GET /api/sessions
 * @access Private
 */
const getMySessions = async (req, res, next) => {
    try {
        const { status, role: queryRole, page = 1, limit = 10 } = req.query;
        const userId = req.user._id;

        // Build filter based on user's role or explicit query param
        let filter = {};
        if (queryRole === "tutor" || req.user.role === "tutor") {
            filter.tutor = userId;
        } else if (queryRole === "learner") {
            filter.learner = userId;
        } else {
            filter.$or = [{ learner: userId }, { tutor: userId }];
        }

        if (status) filter.status = status;

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const [sessions, total] = await Promise.all([
            Session.find(filter)
                .populate("learner", "name email avatar")
                .populate("tutor", "name email avatar")
                .sort({ scheduledAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Session.countDocuments(filter),
        ]);

        return res.json({
            success: true,
            message: "Sessions fetched.",
            data: { sessions, pagination: { total, page: parseInt(page), limit: parseInt(limit) } },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get single session by ID
 * @route  GET /api/sessions/:id
 * @access Private (learner or tutor of the session)
 */
const getSessionById = async (req, res, next) => {
    try {
        const session = await Session.findById(req.params.id)
            .populate("learner", "name email avatar")
            .populate("tutor", "name email avatar skills");

        if (!session) return res.status(404).json({ success: false, message: "Session not found." });

        const userId = req.user._id.toString();
        if (session.learner._id.toString() !== userId && session.tutor._id.toString() !== userId && req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Access denied." });
        }

        return res.json({ success: true, message: "Session fetched.", data: session });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Update session status (confirm / complete / cancel)
 * @route  PATCH /api/sessions/:id/status
 * @access Private
 */
const updateSessionStatus = async (req, res, next) => {
    try {
        const { status, meetingLink, cancelReason } = req.body;
        const VALID_STATUSES = ["confirmed", "completed", "cancelled", "rescheduled"];

        if (!status || !VALID_STATUSES.includes(status)) {
            return res.status(400).json({ success: false, message: `Status must be one of: ${VALID_STATUSES.join(", ")}.` });
        }

        const session = await Session.findById(req.params.id)
            .populate("learner", "name email")
            .populate("tutor", "name email");

        if (!session) return res.status(404).json({ success: false, message: "Session not found." });

        const userId = req.user._id.toString();
        const isTutor = session.tutor._id.toString() === userId;
        const isLearner = session.learner._id.toString() === userId;

        if (!isTutor && !isLearner && req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Access denied." });
        }

        // Business rules
        if (status === "confirmed" && !isTutor) {
            return res.status(403).json({ success: false, message: "Only the tutor can confirm a session." });
        }
        if (status === "completed" && !isTutor) {
            return res.status(403).json({ success: false, message: "Only the tutor can mark a session as completed." });
        }

        session.status = status;
        if (meetingLink) session.meetingLink = meetingLink;
        if (status === "cancelled") {
            session.cancelReason = cancelReason || "";
            session.cancelledBy = req.user._id;
        }
        if (status === "completed") {
            // Increment tutor's session count
            await User.findByIdAndUpdate(session.tutor._id, { $inc: { totalSessions: 1 } });
        }

        await session.save();

        // Send email notifications
        if (status === "cancelled") {
            const tmpl = emailTemplates.sessionCancelled(
                session.learner.name,
                session.skill,
                session.cancelReason
            );
            sendEmail({ to: session.learner.email, ...tmpl });
        }

        return res.json({ success: true, message: `Session ${status}.`, data: session });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Cancel session (shortcut for learner)
 * @route  DELETE /api/sessions/:id
 * @access Private
 */
const cancelSession = async (req, res, next) => {
    try {
        const session = await Session.findById(req.params.id);
        if (!session) return res.status(404).json({ success: false, message: "Session not found." });

        const userId = req.user._id.toString();
        if (session.learner.toString() !== userId && session.tutor.toString() !== userId) {
            return res.status(403).json({ success: false, message: "Access denied." });
        }

        if (["completed", "cancelled"].includes(session.status)) {
            return res.status(400).json({ success: false, message: `Cannot cancel a ${session.status} session.` });
        }

        session.status = "cancelled";
        session.cancelledBy = req.user._id;
        session.cancelReason = req.body.reason || "";
        await session.save();

        return res.json({ success: true, message: "Session cancelled.", data: session });
    } catch (err) {
        next(err);
    }
};

module.exports = { bookSession, getMySessions, getSessionById, updateSessionStatus, cancelSession };
