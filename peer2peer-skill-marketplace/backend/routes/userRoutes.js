const express = require("express");
const router = express.Router();
const { getProfile, updateProfile, uploadAvatar, getUserById, deactivateAccount } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { uploadAvatar: avatarUpload } = require("../config/cloudStorage");

// GET  /api/users/profile
router.get("/profile", protect, getProfile);

// PUT  /api/users/profile
router.put("/profile", protect, updateProfile);

// PUT  /api/users/avatar  (multipart/form-data, field: "avatar")
router.put("/avatar", protect, avatarUpload.single("avatar"), uploadAvatar);

// DELETE /api/users/profile  (soft-delete)
router.delete("/profile", protect, deactivateAccount);

// GET  /api/users/:id  (public)
router.get("/:id", getUserById);

module.exports = router;
