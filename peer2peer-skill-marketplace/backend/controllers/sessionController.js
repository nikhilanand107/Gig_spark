const Session = require("../models/Session");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { sendEmail, emailTemplates } = require("../utils/sendEmail");

/**
 * @desc   Book a new session
 * @route  POST /api/sessions/book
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
            // status defaults to "pending" — awaiting tutor approval
        });

        const populated = await session.populate([
            { path: "learner", select: "name email avatar" },
            { path: "tutor", select: "name email avatar" },
        ]);

        // ── Fire in-app notification to tutor ─────────────────────────────────
        await Notification.create({
            recipient: tutorId,
            sender: req.user._id,
            type: "booking_request",
            session: session._id,
            message: `${populated.learner.name} has requested a session on "${skill}" scheduled for ${new Date(scheduledAt).toLocaleString()}.`,
        });

        // Email: notify tutor about new booking request
        try {
            sendEmail({
                to: populated.tutor.email,
                subject: "New Session Booking Request – GigSpark",
                html: `<p>Hi ${populated.tutor.name},</p>
                       <p><strong>${populated.learner.name}</strong> has requested a session on <strong>${skill}</strong>
                       scheduled for <strong>${new Date(scheduledAt).toLocaleString()}</strong>.</p>
                       <p>Please log in to GigSpark to Accept or Reject this request.</p>`,
            });
        } catch (_) { /* non-fatal */ }

        return res.status(201).json({ success: true, message: "Session booking request sent. Awaiting tutor approval.", data: populated });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get sessions for logged-in user (as learner OR tutor)
 * @route  GET /api/sessions/my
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
            await User.findByIdAndUpdate(session.tutor._id, { $inc: { totalSessions: 1 } });
        }

        await session.save();

        // ── In-app notifications ───────────────────────────────────────────────
        if (status === "confirmed") {
            // Notify learner: session accepted
            await Notification.create({
                recipient: session.learner._id,
                sender: session.tutor._id,
                type: "booking_accepted",
                session: session._id,
                message: `${session.tutor.name} has accepted your session request for "${session.skill}". Your session is confirmed!`,
            });
        } else if (status === "cancelled" && isTutor) {
            // Notify learner: session rejected by tutor
            await Notification.create({
                recipient: session.learner._id,
                sender: session.tutor._id,
                type: "booking_rejected",
                session: session._id,
                message: `${session.tutor.name} has declined your session request for "${session.skill}". ${cancelReason ? `Reason: ${cancelReason}` : ""}`,
            });
        }

        // Email notifications
        if (status === "cancelled") {
            try {
                const tmpl = emailTemplates.sessionCancelled(
                    session.learner.name,
                    session.skill,
                    session.cancelReason
                );
                sendEmail({ to: session.learner.email, ...tmpl });
            } catch (_) { /* non-fatal */ }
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

/**
 * @desc   Tutor requests session to be marked as completed
 * @route  PATCH /api/sessions/:id/request-completion
 * @access Private (tutor)
 */
const requestSessionCompletion = async (req, res, next) => {
    try {
        const session = await Session.findById(req.params.id)
            .populate("learner", "name email")
            .populate("tutor", "name email");

        if (!session) return res.status(404).json({ success: false, message: "Session not found." });

        if (session.tutor._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Only the tutor can request completion." });
        }

        if (session.status !== "confirmed") {
            return res.status(400).json({ success: false, message: "Only confirmed sessions can be marked for completion." });
        }

        session.completionRequested = true;
        session.completionRequestedAt = new Date();
        await session.save();

        // Notify learner
        await Notification.create({
            recipient: session.learner._id,
            sender: session.tutor._id,
            type: "session_completion_request",
            session: session._id,
            message: `${session.tutor.name} has marked the session "${session.skill}" as finished. Please confirm to complete and leave a rating.`,
        });

        return res.json({ success: true, message: "Completion request sent to learner.", data: session });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Learner confirms session completion
 * @route  PATCH /api/sessions/:id/confirm-completion
 * @access Private (learner)
 */
const confirmSessionCompletion = async (req, res, next) => {
    try {
        const session = await Session.findById(req.params.id)
            .populate("learner", "name email")
            .populate("tutor", "name email");

        if (!session) return res.status(404).json({ success: false, message: "Session not found." });

        if (session.learner._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Only the learner can confirm completion." });
        }

        if (!session.completionRequested) {
            return res.status(400).json({ success: false, message: "Tutor has not requested completion yet." });
        }

        session.status = "completed";
        await session.save();

        // Increment tutor session count
        await User.findByIdAndUpdate(session.tutor._id, { $inc: { totalSessions: 1 } });

        // Notify tutor
        await Notification.create({
            recipient: session.tutor._id,
            sender: session.learner._id,
            type: "session_completed",
            session: session._id,
            message: `${session.learner.name} has confirmed the completion of your session on "${session.skill}".`,
        });

        return res.json({ success: true, message: "Session marked as completed.", data: session });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Mark session as paid (simple simulation)
 * @route  PATCH /api/sessions/:id/pay
 * @access Private
 */
const markSessionAsPaid = async (req, res, next) => {
    try {
        const session = await Session.findById(req.params.id);
        if (!session) return res.status(404).json({ success: false, message: "Session not found." });

        session.paymentStatus = "paid";
        // session.status = "confirmed"; // Removed auto-confirm
        await session.save();

        const populated = await session.populate("learner", "name");
        await Notification.create({
            recipient: session.tutor,
            sender: session.learner,
            type: "session_completed",
            session: session._id,
            message: `Learner ${populated.learner.name} has marked the session on "${session.skill}" as paid manually.`,
        }).catch(err => console.error("Notification failed:", err));

        return res.json({ success: true, message: "Session marked as paid.", data: session });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    bookSession,
    getMySessions,
    getSessionById,
    updateSessionStatus,
    markSessionAsPaid,
    cancelSession,
    requestSessionCompletion,
    confirmSessionCompletion
};

