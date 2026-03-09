import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE });
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("gs_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Demo tutor data used ONLY as display fallback when DB has no tutors yet
export const DEMO_TUTORS = [
    {
        id: "t1", name: "Sarah Chen", avatar: null, skill: "React & Node.js",
        rating: 4.9, reviews: 128, hourlyRate: 45, sessions: 312,
        bio: "Senior full-stack engineer with 8 years of experience. Passionate about teaching React and modern web development.",
        tags: ["React", "Node.js", "TypeScript", "MongoDB"], online: true, verified: true,
    },
    {
        id: "t2", name: "Alex Kumar", avatar: null, skill: "Python & Machine Learning",
        rating: 4.8, reviews: 95, hourlyRate: 60, sessions: 210,
        bio: "ML engineer at a leading AI startup. Specialises in PyTorch, scikit-learn, and data science workflows.",
        tags: ["Python", "ML", "PyTorch", "Data Science"], online: false, verified: true,
    },
    {
        id: "t3", name: "Maria López", avatar: null, skill: "UI/UX Design",
        rating: 4.7, reviews: 74, hourlyRate: 55, sessions: 180,
        bio: "Lead designer with a portfolio spanning fintech, health-tech, and e-commerce. Figma expert.",
        tags: ["Figma", "UI/UX", "Prototyping", "Design Systems"], online: true, verified: false,
    },
    {
        id: "t4", name: "James Osei", avatar: null, skill: "iOS & Swift Development",
        rating: 4.9, reviews: 56, hourlyRate: 70, sessions: 140,
        bio: "iOS developer with 6 years of App Store launches. Loves helping newcomers build their first app.",
        tags: ["Swift", "iOS", "Xcode", "SwiftUI"], online: true, verified: true,
    },
    {
        id: "t5", name: "Priya Sharma", avatar: null, skill: "Data Science & Analytics",
        rating: 4.6, reviews: 88, hourlyRate: 50, sessions: 220,
        bio: "Data scientist specialising in business analytics, SQL, and dashboard creation with Power BI.",
        tags: ["SQL", "Power BI", "Excel", "Statistics"], online: false, verified: true,
    },
    {
        id: "t6", name: "Luca Ferrari", avatar: null, skill: "DevOps & Cloud",
        rating: 4.8, reviews: 42, hourlyRate: 80, sessions: 98,
        bio: "AWS Solutions Architect and Kubernetes specialist. Helps teams ship faster with CI/CD pipelines.",
        tags: ["AWS", "Docker", "Kubernetes", "CI/CD"], online: true, verified: true,
    },
];

const sessionService = {
    getTutors: async (filters = {}) => {
        try {
            const { data } = await api.get("/tutors", { params: filters });
            // backend returns { success, data: { tutors: [...], pagination: {...} } }
            const tutors = data?.data?.tutors || [];
            if (tutors.length === 0) return DEMO_TUTORS;
            return tutors.map((t) => ({
                id: t._id,
                _id: t._id,
                name: t.name,
                avatar: t.avatar || null,
                skill: Array.isArray(t.skills) ? t.skills[0] : (t.skills || ""),
                rating: t.averageRating || 0,
                reviews: t.ratingCount || 0,
                hourlyRate: t.hourlyRate || 0,
                sessions: t.totalSessions || 0,
                bio: t.bio || "",
                tags: Array.isArray(t.skills) ? t.skills : [t.skills].filter(Boolean),
                online: false,
                verified: true,
                isDemo: false,
            }));
        } catch {
            return DEMO_TUTORS;
        }
    },

    getTutorById: async (id) => {
        // If this looks like a demo ID (not a MongoDB ObjectId), return null immediately
        if (!id || id.length < 20) return null;
        try {
            const { data } = await api.get(`/tutors/${id}`);
            // backend returns { success, data: { tutor: {...}, videos: [...] } }
            const t = data?.data?.tutor || data?.data;
            const videos = data?.data?.videos || [];

            if (!t) return null;

            return {
                tutor: {
                    id: t._id,
                    _id: t._id,
                    name: t.name,
                    avatar: t.avatar || null,
                    skill: Array.isArray(t.skills) ? t.skills[0] : (t.skills || ""),
                    rating: t.averageRating || 0,
                    reviews: t.ratingCount || 0,
                    hourlyRate: t.hourlyRate || 0,
                    sessions: t.totalSessions || 0,
                    bio: t.bio || "",
                    tags: Array.isArray(t.skills) ? t.skills : [t.skills].filter(Boolean),
                    online: false,
                    verified: true,
                    isDemo: false,
                },
                videos: videos.map(v => ({
                    id: v._id,
                    title: v.title,
                    description: v.description,
                    src: v.cloudinaryUrl,
                    thumbnail: v.thumbnailUrl,
                    skill: v.skill
                }))
            };
        } catch {
            return null;
        }
    },

    bookSession: async (bookingData) => {
        // Build the scheduled datetime from date + time strings
        let scheduledAt;
        if (bookingData.date && bookingData.time) {
            scheduledAt = new Date(`${bookingData.date}T${bookingData.time}:00`).toISOString();
        } else if (bookingData.scheduledAt) {
            scheduledAt = bookingData.scheduledAt;
        }

        // Build price — prefer 'total' (from Booking.jsx), fall back to 'price'
        const price = parseFloat(bookingData.total ?? bookingData.price) || 0;

        const payload = {
            tutorId: bookingData.tutorId,
            skill: bookingData.topic || bookingData.skill || "General",
            title: bookingData.topic || bookingData.skill || "Session",
            scheduledAt,
            duration: parseInt(bookingData.duration, 10) || 60,
            price,
            notes: bookingData.notes || "",
        };

        const { data } = await api.post("/sessions/book", payload);
        const result = data?.data || data;

        // Normalise _id → id for React Router navigation
        if (result?._id && !result.id) result.id = result._id;

        return result;
    },

    updateSessionStatus: async (sessionId, status, cancelReason = "") => {
        const { data } = await api.patch(`/sessions/${sessionId}/status`, { status, cancelReason });
        return data?.data || data;
    },

    getUserSessions: async () => {
        try {
            const { data } = await api.get("/sessions/my");
            // Backend returns { success, data: { sessions: [], pagination: {} } }
            return data?.data?.sessions || data?.data || data || [];
        } catch {
            return [];
        }
    },

    getSessionById: async (sessionId) => {
        try {
            const { data } = await api.get(`/sessions/${sessionId}`);
            return data?.data || data;
        } catch {
            return null;
        }
    },

    requestSessionCompletion: async (sessionId) => {
        const { data } = await api.patch(`/sessions/${sessionId}/request-completion`);
        return data?.data || data;
    },

    confirmSessionCompletion: async (sessionId) => {
        const { data } = await api.patch(`/sessions/${sessionId}/confirm-completion`);
        return data?.data || data;
    },
    paySession: async (sessionId) => {
        const { data } = await api.patch(`/sessions/${sessionId}/pay`);
        return data?.data || data;
    },
};

export default sessionService;
