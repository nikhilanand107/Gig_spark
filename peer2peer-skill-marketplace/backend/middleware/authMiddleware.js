const { verifyAccessToken } = require("../config/jwt");
const User = require("../models/User");

/**
 * protect — requires a valid Bearer JWT
 */
const protect = async (req, res, next) => {
    try {
        let token;
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith("Bearer ")) {
            token = authHeader.split(" ")[1];
        }

        if (!token) {
            return res
                .status(401)
                .json({ success: false, message: "Not authorised. No token provided." });
        }

        const decoded = verifyAccessToken(token);
        const user = await User.findById(decoded.id).select("-password -refreshToken");

        if (!user) {
            return res.status(401).json({ success: false, message: "User no longer exists." });
        }

        if (!user.isActive) {
            return res.status(403).json({ success: false, message: "Account has been deactivated." });
        }

        req.user = user;
        next();
    } catch (err) {
        if (err.name === "TokenExpiredError") {
            return res.status(401).json({ success: false, message: "Token expired. Please login again." });
        }
        return res.status(401).json({ success: false, message: "Invalid token." });
    }
};

/**
 * restrictTo — role-based guard (call after protect)
 * Usage: restrictTo("tutor", "admin")
 */
const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Requires role: ${roles.join(" or ")}.`,
            });
        }
        next();
    };
};

/**
 * optionalAuth — attaches user if token present but does NOT block unauthenticated requests
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith("Bearer ")) {
            const token = authHeader.split(" ")[1];
            const decoded = verifyAccessToken(token);
            const user = await User.findById(decoded.id).select("-password -refreshToken");
            if (user && user.isActive) req.user = user;
        }
    } catch (_) {
        // silently ignore — request continues unauthenticated
    }
    next();
};

module.exports = { protect, restrictTo, optionalAuth };
