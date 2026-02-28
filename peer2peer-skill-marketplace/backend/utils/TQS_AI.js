const axios = require("axios");

/**
 * Get Tutor Quality Score from Python AI microservice.
 *
 * @param {Object} payload - tutor data to score
 * @param {string} payload.tutorId
 * @param {string[]} payload.skills
 * @param {number} payload.averageRating
 * @param {number} payload.ratingCount
 * @param {number} payload.totalSessions
 * @param {string} payload.bio
 * @param {string[]} payload.videoUrls - Cloudinary video URLs
 * @returns {Promise<{score: number, breakdown: Object}|null>}
 */
const getTutorQualityScore = async (payload) => {
    const AI_URL = process.env.AI_SERVICE_URL;
    const AI_KEY = process.env.AI_SERVICE_API_KEY;

    if (!AI_URL) {
        console.warn("⚠️  AI_SERVICE_URL not configured — TQS skipped.");
        return null;
    }

    try {
        const response = await axios.post(`${AI_URL}/api/tqs`, payload, {
            headers: {
                "Content-Type": "application/json",
                "x-api-key": AI_KEY || "",
            },
            timeout: 15000, // 15s timeout
        });

        if (response.data && response.data.score !== undefined) {
            return {
                score: response.data.score,
                breakdown: response.data.breakdown || {},
            };
        }

        return null;
    } catch (err) {
        // Gracefully degrade — TQS is best-effort, should not block the response
        if (err.code === "ECONNREFUSED" || err.code === "ETIMEDOUT") {
            console.warn("⚠️  AI microservice unreachable — TQS skipped.");
        } else {
            console.error("❌ TQS AI call failed:", err.message);
        }
        return null;
    }
};

/**
 * Request the AI service to analyse a demo video for quality signals.
 *
 * @param {Object} params
 * @param {string} params.tutorId
 * @param {string} params.videoUrl
 * @param {string} params.videoPublicId
 * @returns {Promise<Object|null>}
 */
const analyseVideo = async ({ tutorId, videoUrl, videoPublicId }) => {
    const AI_URL = process.env.AI_SERVICE_URL;
    const AI_KEY = process.env.AI_SERVICE_API_KEY;

    if (!AI_URL) return null;

    try {
        const response = await axios.post(
            `${AI_URL}/api/analyse-video`,
            { tutorId, videoUrl, videoPublicId },
            {
                headers: { "Content-Type": "application/json", "x-api-key": AI_KEY || "" },
                timeout: 30000,
            }
        );
        return response.data || null;
    } catch (err) {
        console.warn("⚠️  Video analysis AI call failed:", err.message);
        return null;
    }
};

module.exports = { getTutorQualityScore, analyseVideo };
