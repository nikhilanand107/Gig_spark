const express = require("express");
const router = express.Router();
const {
    createRequest,
    listOpenRequests,
    getMyRequests,
    getRequestById,
    updateRequest,
    deleteRequest,
    submitProposal,
} = require("../controllers/skillRequestController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

// POST  /api/skill-requests  — create a request (learner)
router.post("/", protect, restrictTo("learner"), createRequest);

// GET   /api/skill-requests  — list all open requests (public browse)
router.get("/", listOpenRequests);

// GET   /api/skill-requests/my  — get logged-in learner's requests
router.get("/my", protect, getMyRequests);

// GET   /api/skill-requests/:id  — get single request
router.get("/:id", getRequestById);

// PUT   /api/skill-requests/:id  — update request (owner)
router.put("/:id", protect, restrictTo("learner"), updateRequest);

// DELETE /api/skill-requests/:id  — delete request (owner)
router.delete("/:id", protect, restrictTo("learner"), deleteRequest);

// POST  /api/skill-requests/:id/proposals  — tutor submits proposal
router.post("/:id/proposals", protect, restrictTo("tutor"), submitProposal);

module.exports = router;
