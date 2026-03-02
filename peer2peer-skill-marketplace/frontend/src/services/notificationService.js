import axios from "axios";

const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:5000/api") + "/notifications";
const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("gs_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

const notificationService = {
    getNotifications: async () => {
        const { data } = await api.get("/");
        return data?.data || { notifications: [], unreadCount: 0 };
    },

    markRead: async (id) => {
        const { data } = await api.patch(`/${id}/read`);
        return data?.data;
    },

    markAllRead: async () => {
        const { data } = await api.patch("/read-all");
        return data?.success;
    },
};

export default notificationService;
