import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE });
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("gs_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

const userService = {
    getProfile: async (userId) => {
        try {
            const { data } = await api.get(`/users/${userId}`);
            return data;
        } catch {
            return null;
        }
    },

    updateProfile: async (userId, profileData) => {
        // userId param kept for API compatibility but backend uses JWT identity
        const { data } = await api.put(`/users/profile`, profileData);
        return data;
    },

    // ── Reviews (backed by /api/ratings) ────────────────────────────────────
    getReviews: async (tutorId) => {
        try {
            const { data } = await api.get(`/ratings/tutor/${tutorId}`);
            // Backend returns { success, data: { ratings, pagination } }
            const ratings = data?.data?.ratings || [];
            return ratings.map((r) => ({
                id: r._id,
                reviewer: r.reviewer?.name || "Anonymous",
                rating: r.rating,
                comment: r.comment,
                date: new Date(r.createdAt).toISOString().split("T")[0],
                avatar: r.reviewer?.avatar || null,
            }));
        } catch {
            return [];
        }
    },

    submitReview: async (reviewData) => {
        // reviewData: { tutorId, rating, comment }
        // Backend needs { sessionId, rating, comment } — but we expose a simpler
        // "free review" endpoint that doesn't require a session.
        // POST /api/ratings/free for an open review (added below).
        // For now call the existing route; if there's no sessionId, we use tutorId.
        const { data } = await api.post("/ratings/free", reviewData);
        return data?.data || data;
    },
};

export default userService;
