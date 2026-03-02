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
        // Throw on failure so the caller (AuthContext) can show the real error to the user
        const { data } = await api.post("/auth/login", { email, password });
        return data;
    },

    register: async (formData) => {
        // Throw on failure so the caller (AuthContext) can show the real error to the user
        const { data } = await api.post("/auth/register", formData);
        return data;
    },

    getProfile: async () => {
        const { data } = await api.get("/users/profile");
        return data;
    },
};

export default authService;
