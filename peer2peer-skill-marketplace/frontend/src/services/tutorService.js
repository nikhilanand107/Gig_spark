import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("gs_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

const tutorService = {
    updateProfile: async (profileData) => {
        const { data } = await api.put("/tutors/profile", profileData);
        return data;
    },

    uploadDemoVideo: async (formData) => {
        const { data } = await api.post("/tutors/demo-video", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return data;
    },

    getTutorProfile: async (tutorId) => {
        const { data } = await api.get(`/tutors/${tutorId}`);
        return data?.data;
    },
};

export default tutorService;
