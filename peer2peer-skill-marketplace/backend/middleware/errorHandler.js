/**
 * Central error handler middleware
 * Must be the last middleware registered in server.js
 */
const errorHandler = (err, req, res, _next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // ── Mongoose: document not found (CastError on invalid ObjectId) ──────────
    if (err.name === "CastError") {
        statusCode = 400;
        message = `Invalid ${err.path}: ${err.value}`;
    }

    // ── Mongoose: duplicate key (e.g., unique email) ──────────────────────────
    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue)[0];
        message = `${field.charAt(0).toUpperCase() + field.slice(1)} already in use.`;
    }

    // ── Mongoose: validation errors ───────────────────────────────────────────
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map((e) => e.message)
            .join(". ");
    }

    // ── JWT errors ────────────────────────────────────────────────────────────
    if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid token.";
    }

    if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Token expired. Please login again.";
    }

    // ── Multer errors ─────────────────────────────────────────────────────────
    if (err.code === "LIMIT_FILE_SIZE") {
        statusCode = 413;
        message = "File too large.";
    }

    if (err.code === "LIMIT_UNEXPECTED_FILE") {
        statusCode = 400;
        message = "Unexpected file field in upload.";
    }

    // ── Log in development ────────────────────────────────────────────────────
    if (process.env.NODE_ENV === "development") {
        console.error("❌ Error:", err);
    }

    return res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
};

module.exports = errorHandler;
