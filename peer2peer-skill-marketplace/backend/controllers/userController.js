const User = require("../models/User");
const { deleteImage } = require("../utils/videoProcessing");

/**
 * @desc   Get my profile
 * @route  GET /api/users/profile
 * @access Private
 */
const getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        return res.json({ success: true, message: "Profile fetched.", data: user });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Update my profile
 * @route  PUT /api/users/profile
 * @access Private
 */
const updateProfile = async (req, res, next) => {
    try {
        const allowedFields = [
            "name", "bio", "location", "skills", "hourlyRate",
            "experience", "education", "languages",
        ];

        const updates = {};
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        });

        const user = await User.findByIdAndUpdate(req.user._id, updates, {
            new: true,
            runValidators: true,
        });

        return res.json({ success: true, message: "Profile updated.", data: user });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Upload / update avatar
 * @route  PUT /api/users/avatar
 * @access Private
 * Middleware: uploadAvatar.single("avatar") must be applied in routes
 */
const uploadAvatar = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No image file provided." });
        }

        const user = await User.findById(req.user._id);

        // Delete old avatar from Cloudinary if it exists
        if (user.avatar && user.avatar.includes("cloudinary")) {
            const oldPublicId = user.avatar.split("/").slice(-2).join("/").split(".")[0];
            await deleteImage(oldPublicId).catch(() => { }); // non-blocking
        }

        user.avatar = req.file.path; // Cloudinary secure URL
        await user.save({ validateBeforeSave: false });

        return res.json({
            success: true,
            message: "Avatar updated.",
            data: { avatar: user.avatar },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get any user by ID (public)
 * @route  GET /api/users/:id
 * @access Public
 */
const getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id).select(
            "-refreshToken -isEmailVerified"
        );

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        return res.json({ success: true, message: "User fetched.", data: user });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Deactivate (soft-delete) my account
 * @route  DELETE /api/users/profile
 * @access Private
 */
const deactivateAccount = async (req, res, next) => {
    try {
        await User.findByIdAndUpdate(req.user._id, { isActive: false, refreshToken: "" });
        return res.json({ success: true, message: "Account deactivated." });
    } catch (err) {
        next(err);
    }
};

module.exports = { getProfile, updateProfile, uploadAvatar, getUserById, deactivateAccount };
