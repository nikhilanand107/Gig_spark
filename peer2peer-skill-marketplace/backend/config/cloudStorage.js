const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

// Initialise Cloudinary with env credentials
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
});

// ─── Avatar / Profile Picture Storage ─────────────────────────────────────────
const avatarStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "gigspark/avatars",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [{ width: 400, height: 400, crop: "fill", quality: "auto" }],
    },
});

// ─── Demo Video Storage ────────────────────────────────────────────────────────
const videoStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "gigspark/demo_videos",
        resource_type: "video",
        allowed_formats: ["mp4", "mov", "avi", "mkv", "webm"],
        transformation: [{ quality: "auto", fetch_format: "mp4" }],
        eager: [
            { width: 1280, height: 720, crop: "limit", format: "mp4" },      // 720p version
            { width: 640, height: 360, crop: "fill", format: "jpg" },         // thumbnail
        ],
        eager_async: true,
    },
});

// ─── Multer upload instances ───────────────────────────────────────────────────
const uploadAvatar = multer({
    storage: avatarStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    fileFilter: (_req, file, cb) => {
        if (file.mimetype.startsWith("image/")) return cb(null, true);
        cb(new Error("Only image files are allowed for avatars"), false);
    },
});

const uploadVideo = multer({
    storage: videoStorage,
    limits: { fileSize: 200 * 1024 * 1024 }, // 200 MB
    fileFilter: (_req, file, cb) => {
        if (file.mimetype.startsWith("video/")) return cb(null, true);
        cb(new Error("Only video files are allowed for demo uploads"), false);
    },
});

module.exports = { cloudinary, uploadAvatar, uploadVideo };
