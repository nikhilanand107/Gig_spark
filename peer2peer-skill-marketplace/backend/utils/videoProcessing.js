const { cloudinary } = require("../config/cloudStorage");

/**
 * Delete a video from Cloudinary by its public_id
 * @param {string} publicId
 */
const deleteVideo = async (publicId) => {
    try {
        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: "video",
            invalidate: true,
        });
        return result;
    } catch (err) {
        console.error("❌ Cloudinary video delete error:", err.message);
        throw err;
    }
};

/**
 * Delete an image (avatar) from Cloudinary by its public_id
 * @param {string} publicId
 */
const deleteImage = async (publicId) => {
    try {
        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: "image",
            invalidate: true,
        });
        return result;
    } catch (err) {
        console.error("❌ Cloudinary image delete error:", err.message);
        throw err;
    }
};

/**
 * Get metadata (duration, dimensions, etc.) for a Cloudinary resource
 * @param {string} publicId
 * @param {"video"|"image"} resourceType
 */
const getResourceMetadata = async (publicId, resourceType = "video") => {
    try {
        const data = await cloudinary.api.resource(publicId, { resource_type: resourceType });
        return {
            duration: data.duration || 0,
            width: data.width || 0,
            height: data.height || 0,
            fileSize: data.bytes || 0,
            format: data.format || "",
            secureUrl: data.secure_url || "",
            thumbnailUrl: cloudinary.url(publicId, {
                resource_type: "video",
                format: "jpg",
                transformation: [{ width: 640, height: 360, crop: "fill" }],
            }),
        };
    } catch (err) {
        console.error("❌ Cloudinary metadata fetch error:", err.message);
        return null;
    }
};

/**
 * Generate an optimised delivery URL for a video with optional transformations
 * @param {string} publicId
 * @param {Object} opts
 * @param {number} opts.width
 * @param {number} opts.height
 * @param {string} opts.quality - "auto" | "auto:low" | "auto:good"
 */
const generateVideoUrl = (publicId, opts = {}) => {
    const { width = 1280, height = 720, quality = "auto" } = opts;
    return cloudinary.url(publicId, {
        resource_type: "video",
        secure: true,
        transformation: [{ width, height, crop: "limit", quality, fetch_format: "mp4" }],
    });
};

module.exports = { deleteVideo, deleteImage, getResourceMetadata, generateVideoUrl };
