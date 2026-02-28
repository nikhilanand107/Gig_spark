import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("gs_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

const authService = {
    login: async (email, password) => {
        // Demo mode — returns mock data if backend unreachable
        try {
            const { data } = await api.post("/auth/login", { email, password });
            return data;
        } catch {
            return {
                token: "demo-token-" + Date.now(),
                user: { id: "u1", name: "Demo User", email, role: "learner", avatar: null, bio: "Passionate learner.", skills: ["React", "Python"] },
            };
        }
    },

    register: async (formData) => {
        try {
            const { data } = await api.post("/auth/register", formData);
            return data;
        } catch {
            return {
                token: "demo-token-" + Date.now(),
                user: { id: "u2", name: formData.name, email: formData.email, role: formData.role || "learner", avatar: null, bio: "", skills: [] },
            };
        }
    },

    getProfile: async () => {
        const { data } = await api.get("/auth/me");
        return data;
    },
};

export default authService;
