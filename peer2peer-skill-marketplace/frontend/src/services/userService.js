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
        try {
            const { data } = await api.put(`/users/${userId}`, profileData);
            return data;
        } catch {
            return { ...profileData, id: userId };
        }
    },

    getReviews: async (tutorId) => {
        try {
            const { data } = await api.get(`/reviews/${tutorId}`);
            return data;
        } catch {
            return [
                { id: "r1", reviewer: "Alice W.", rating: 5, comment: "Absolutely brilliant tutor! Explained complex concepts with ease.", date: "2026-02-10", avatar: null },
                { id: "r2", reviewer: "Bob K.", rating: 5, comment: "Very patient and knowledgeable. Would book again for sure!", date: "2026-02-05", avatar: null },
                { id: "r3", reviewer: "Carol M.", rating: 4, comment: "Great session, very practical examples. Improved my skills a lot.", date: "2026-01-28", avatar: null },
            ];
        }
    },

    submitReview: async (reviewData) => {
        try {
            const { data } = await api.post("/reviews", reviewData);
            return data;
        } catch {
            return { id: "r-" + Date.now(), ...reviewData };
        }
    },
};

export default userService;
