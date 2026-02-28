const User = require("../models/User");
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require("../config/jwt");
const { sendEmail, emailTemplates } = require("../utils/sendEmail");

/**
 * @desc   Register a new user
 * @route  POST /api/auth/register
 * @access Public
 */
const register = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Name, email and password are required." });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ success: false, message: "Email already registered." });
        }

        const allowedRoles = ["learner", "tutor"];
        const userRole = allowedRoles.includes(role) ? role : "learner";

        const user = await User.create({ name, email, password, role: userRole });

        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        // save refresh token hash to user (raw value; middleware verifies it)
        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        // Send welcome email (non-blocking)
        const tmpl = emailTemplates.welcome(user.name);
        sendEmail({ to: user.email, ...tmpl });

        return res.status(201).json({
            success: true,
            message: "Registration successful.",
            data: {
                accessToken,
                refreshToken,
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    avatar: user.avatar,
                },
            },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Login
 * @route  POST /api/auth/login
 * @access Public
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required." });
        }

        const user = await User.findOne({ email }).select("+password +refreshToken");

        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ success: false, message: "Invalid email or password." });
        }

        if (!user.isActive) {
            return res.status(403).json({ success: false, message: "Account deactivated. Contact support." });
        }

        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            data: {
                accessToken,
                refreshToken,
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    avatar: user.avatar,
                    tqsScore: user.tqsScore,
                    averageRating: user.averageRating,
                },
            },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Refresh access token
 * @route  POST /api/auth/refresh-token
 * @access Public (requires refresh token in body)
 */
const refreshToken = async (req, res, next) => {
    try {
        const { refreshToken: token } = req.body;

        if (!token) {
            return res.status(401).json({ success: false, message: "Refresh token required." });
        }

        let decoded;
        try {
            decoded = verifyRefreshToken(token);
        } catch {
            return res.status(401).json({ success: false, message: "Invalid or expired refresh token." });
        }

        const user = await User.findById(decoded.id).select("+refreshToken");

        if (!user || user.refreshToken !== token) {
            return res.status(401).json({ success: false, message: "Refresh token mismatch or reused." });
        }

        const newAccessToken = generateAccessToken(user._id);
        const newRefreshToken = generateRefreshToken(user._id);

        user.refreshToken = newRefreshToken;
        await user.save({ validateBeforeSave: false });

        return res.json({
            success: true,
            message: "Token refreshed.",
            data: { accessToken: newAccessToken, refreshToken: newRefreshToken },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Logout — invalidate refresh token
 * @route  POST /api/auth/logout
 * @access Private
 */
const logout = async (req, res, next) => {
    try {
        await User.findByIdAndUpdate(req.user._id, { refreshToken: "" });
        return res.json({ success: true, message: "Logged out successfully." });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Get logged-in user
 * @route  GET /api/auth/me
 * @access Private
 */
const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        return res.json({ success: true, message: "User fetched.", data: user });
    } catch (err) {
        next(err);
    }
};

module.exports = { register, login, refreshToken, logout, getMe };
