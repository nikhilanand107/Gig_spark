const SkillRequest = require("../models/SkillRequest");

/**
 * @desc   Create a skill request (learner)
 * @route  POST /api/skill-requests
 * @access Private (learner)
 */
const createRequest = async (req, res, next) => {
    try {
        const { title, description, skill, budgetMin, budgetMax, preferredAt, duration, tags, currency } = req.body;

        if (!title || !description || !skill) {
            return res.status(400).json({ success: false, message: "Title, description and skill are required." });
        }

        const request = await SkillRequest.create({
            learner: req.user._id,
            title,
            description,
            skill,
            budgetMin: budgetMin || 0,
            budgetMax: budgetMax || 0,
            currency: currency || "INR",
            preferredAt: preferredAt || null,
            duration: duration || 60,
            tags: tags || [],
        });

        return res.status(201).json({ success: true, message: "Skill request created.", data: request });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   List all open requests (public — for tutors to browse)
 * @route  GET /api/skill-requests
 * @access Public/Private
 */
const listOpenRequests = async (req, res, next) => {
    try {
        const { skill, page = 1, limit = 10 } = req.query;
        const filter = { status: "open" };
        if (skill) filter.skill = { $regex: new RegExp(skill, "i") };

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const [requests, total] = await Promise.all([
            SkillRequest.find(filter)
                .populate("learner", "name avatar location")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            SkillRequest.countDocuments(filter),
        ]);

        return res.json({
            success: true,
            message: "Open skill requests fetched.",
            data: { requests, pagination: { total, page: parseInt(page), limit: parseInt(limit) } },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get my skill requests (learner's own)
 * @route  GET /api/skill-requests/my
 * @access Private
 */
const getMyRequests = async (req, res, next) => {
    try {
        const requests = await SkillRequest.find({ learner: req.user._id })
            .populate("proposals.tutor", "name avatar averageRating")
            .sort({ createdAt: -1 });
        return res.json({ success: true, message: "My skill requests.", data: requests });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get single skill request by ID
 * @route  GET /api/skill-requests/:id
 * @access Public
 */
const getRequestById = async (req, res, next) => {
    try {
        const request = await SkillRequest.findById(req.params.id)
            .populate("learner", "name avatar location")
            .populate("proposals.tutor", "name avatar averageRating tqsScore skills");

        if (!request) return res.status(404).json({ success: false, message: "Skill request not found." });
        return res.json({ success: true, message: "Skill request fetched.", data: request });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Update a skill request (owner only)
 * @route  PUT /api/skill-requests/:id
 * @access Private (owner learner)
 */
const updateRequest = async (req, res, next) => {
    try {
        const request = await SkillRequest.findOne({ _id: req.params.id, learner: req.user._id });
        if (!request) return res.status(404).json({ success: false, message: "Not found or not yours." });

        const allowed = ["title", "description", "skill", "budgetMin", "budgetMax", "preferredAt", "duration", "tags", "status"];
        allowed.forEach((f) => { if (req.body[f] !== undefined) request[f] = req.body[f]; });

        await request.save();
        return res.json({ success: true, message: "Skill request updated.", data: request });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Delete a skill request (owner only)
 * @route  DELETE /api/skill-requests/:id
 * @access Private (owner learner)
 */
const deleteRequest = async (req, res, next) => {
    try {
        const request = await SkillRequest.findOneAndDelete({ _id: req.params.id, learner: req.user._id });
        if (!request) return res.status(404).json({ success: false, message: "Not found or not yours." });
        return res.json({ success: true, message: "Skill request deleted." });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Submit a proposal on a skill request (tutor)
 * @route  POST /api/skill-requests/:id/proposals
 * @access Private (tutor)
 */
const submitProposal = async (req, res, next) => {
    try {
        const { message, price } = req.body;
        if (!message || price === undefined) {
            return res.status(400).json({ success: false, message: "Message and price are required." });
        }

        const request = await SkillRequest.findById(req.params.id);
        if (!request) return res.status(404).json({ success: false, message: "Skill request not found." });
        if (request.status !== "open") return res.status(400).json({ success: false, message: "This request is no longer accepting proposals." });

        // Prevent duplicate proposals from the same tutor
        const alreadyProposed = request.proposals.some(
            (p) => p.tutor.toString() === req.user._id.toString()
        );
        if (alreadyProposed) return res.status(409).json({ success: false, message: "You have already submitted a proposal." });

        request.proposals.push({ tutor: req.user._id, message, price });
        await request.save();

        const populated = await request.populate("proposals.tutor", "name avatar averageRating");
        return res.status(201).json({ success: true, message: "Proposal submitted.", data: populated });
    } catch (err) {
        next(err);
    }
};

module.exports = { createRequest, listOpenRequests, getMyRequests, getRequestById, updateRequest, deleteRequest, submitProposal };
