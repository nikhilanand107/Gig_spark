const User = require("../models/User");
const DemoVideo = require("../models/DemoVideo");
const { getTutorQualityScore } = require("../utils/TQS_AI");
const { deleteVideo, getResourceMetadata } = require("../utils/videoProcessing");

/**
 * @desc   List all tutors with optional filters
 * @route  GET /api/tutors
 * @access Public
 */
const listTutors = async (req, res, next) => {
    try {
        const {
            skill, minRating, maxRate, minRate,
            sortBy = "averageRating", page = 1, limit = 12,
        } = req.query;

        const query = { role: "tutor", isActive: true };

        if (skill) query.skills = { $regex: new RegExp(skill, "i") };
        if (minRating) query.averageRating = { $gte: parseFloat(minRating) };
        if (minRate || maxRate) {
            query.hourlyRate = {};
            if (minRate) query.hourlyRate.$gte = parseFloat(minRate);
            if (maxRate) query.hourlyRate.$lte = parseFloat(maxRate);
        }

        const sortOptions = {
            averageRating: { averageRating: -1 },
            tqsScore: { tqsScore: -1 },
            hourlyRate: { hourlyRate: 1 },
            newest: { createdAt: -1 },
        };
        const sort = sortOptions[sortBy] || sortOptions.averageRating;

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const [tutors, total] = await Promise.all([
            User.find(query)
                .select("name email avatar bio skills hourlyRate averageRating ratingCount tqsScore totalSessions location languages")
                .sort(sort)
                .skip(skip)
                .limit(parseInt(limit)),
            User.countDocuments(query),
        ]);

        return res.json({
            success: true,
            message: "Tutors fetched.",
            data: {
                tutors,
                pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) },
            },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get a single tutor profile with their demo videos
 * @route  GET /api/tutors/:id
 * @access Public
 */
const getTutorProfile = async (req, res, next) => {
    try {
        const tutor = await User.findOne({ _id: req.params.id, role: "tutor" }).select(
            "-refreshToken -password -isEmailVerified"
        );

        if (!tutor) return res.status(404).json({ success: false, message: "Tutor not found." });

        const videos = await DemoVideo.find({ tutor: tutor._id, isPublic: true }).sort({ createdAt: -1 });

        return res.json({ success: true, message: "Tutor profile fetched.", data: { tutor, videos } });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Update tutor-specific profile fields
 * @route  PUT /api/tutors/profile
 * @access Private (tutor)
 */
const updateTutorProfile = async (req, res, next) => {
    try {
        const allowed = ["bio", "skills", "hourlyRate", "experience", "education", "languages", "location"];
        const updates = {};
        allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

        const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
        return res.json({ success: true, message: "Profile updated.", data: user });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Upload demo video (Cloudinary via Multer)
 * @route  POST /api/tutors/demo-video
 * @access Private (tutor)
 * Middleware: uploadVideo.single("video")
 */
const uploadDemoVideo = async (req, res, next) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: "No video file uploaded." });

        const { title = "Demo Video", description = "", skill = "" } = req.body;

        // Attempt to enrich metadata from Cloudinary
        const meta = await getResourceMetadata(req.file.filename, "video").catch(() => null);

        const video = await DemoVideo.create({
            tutor: req.user._id,
            title,
            description,
            skill,
            cloudinaryUrl: req.file.path,
            publicId: req.file.filename,
            thumbnailUrl: meta?.thumbnailUrl || "",
            duration: meta?.duration || 0,
            fileSize: meta?.fileSize || 0,
            format: meta?.format || "mp4",
            processingStatus: "done",
        });

        return res.status(201).json({ success: true, message: "Demo video uploaded.", data: video });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Delete a demo video
 * @route  DELETE /api/tutors/demo-video/:videoId
 * @access Private (tutor, owner)
 */
const deleteDemoVideo = async (req, res, next) => {
    try {
        const video = await DemoVideo.findOne({ _id: req.params.videoId, tutor: req.user._id });
        if (!video) return res.status(404).json({ success: false, message: "Video not found or not yours." });

        await deleteVideo(video.publicId).catch(() => { });
        await video.deleteOne();

        return res.json({ success: true, message: "Demo video deleted." });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Compute & store TQS score via AI microservice
 * @route  POST /api/tutors/tqs
 * @access Private (tutor)
 */
const computeTQS = async (req, res, next) => {
    try {
        const tutor = await User.findById(req.user._id);
        const videos = await DemoVideo.find({ tutor: tutor._id, isPublic: true }).select("cloudinaryUrl");

        const payload = {
            tutorId: tutor._id.toString(),
            skills: tutor.skills,
            averageRating: tutor.averageRating,
            ratingCount: tutor.ratingCount,
            totalSessions: tutor.totalSessions,
            bio: tutor.bio,
            videoUrls: videos.map((v) => v.cloudinaryUrl),
        };

        const result = await getTutorQualityScore(payload);

        if (!result) {
            return res.status(503).json({
                success: false,
                message: "AI service unavailable. TQS could not be computed right now.",
            });
        }

        tutor.tqsScore = result.score;
        tutor.tqsUpdatedAt = new Date();
        await tutor.save({ validateBeforeSave: false });

        return res.json({
            success: true,
            message: "TQS computed and saved.",
            data: { tqsScore: result.score, breakdown: result.breakdown },
        });
    } catch (err) {
        next(err);
    }
};

module.exports = { listTutors, getTutorProfile, updateTutorProfile, uploadDemoVideo, deleteDemoVideo, computeTQS };
