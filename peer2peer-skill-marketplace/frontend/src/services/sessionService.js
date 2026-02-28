import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE });
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("gs_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Demo tutor data for UI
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
            return data;
        } catch {
            return DEMO_TUTORS;
        }
    },

    getTutorById: async (id) => {
        try {
            const { data } = await api.get(`/tutors/${id}`);
            return data;
        } catch {
            return DEMO_TUTORS.find((t) => t.id === id) || DEMO_TUTORS[0];
        }
    },

    bookSession: async (bookingData) => {
        try {
            const { data } = await api.post("/sessions/book", bookingData);
            return data;
        } catch {
            return { id: "sess-" + Date.now(), ...bookingData, status: "confirmed" };
        }
    },

    getUserSessions: async () => {
        try {
            const { data } = await api.get("/sessions/my");
            return data;
        } catch {
            return [
                { id: "sess1", tutor: DEMO_TUTORS[0], date: "2026-03-05", time: "15:00", status: "upcoming", duration: 60, topic: "React Hooks deep dive" },
                { id: "sess2", tutor: DEMO_TUTORS[1], date: "2026-02-20", time: "10:00", status: "completed", duration: 90, topic: "Intro to PyTorch" },
            ];
        }
    },
};

export default sessionService;
