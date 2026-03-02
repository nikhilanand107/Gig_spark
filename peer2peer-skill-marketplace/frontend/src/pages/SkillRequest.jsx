import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE });
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("gs_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

const SKILL_CATEGORIES = [
    "Web Development", "Mobile Development", "Data Science & ML",
    "UI/UX Design", "DevOps & Cloud", "Cybersecurity",
    "Language Learning", "Business & Finance", "Other",
];
const URGENCY_OPTS = [
    { value: "flexible", label: "Flexible", desc: "Anytime in the next 2 weeks" },
    { value: "soon", label: "Soon", desc: "Within 3 days" },
    { value: "urgent", label: "Urgent", desc: "Within 24 hours (+15%)" },
];
const BUDGET_OPTS = [
    { label: "$20–$40/hr", min: 20, max: 40 },
    { label: "$40–$70/hr", min: 40, max: 70 },
    { label: "$70–$100/hr", min: 70, max: 100 },
    { label: "$100+/hr", min: 100, max: 200 },
];

const SkillRequest = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        title: "",
        category: "",
        description: "",
        urgency: "flexible",
        budget: "",
        experience: "beginner",
        sessionLength: "60",
    });
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user) {
            toast.error("Please log in to submit a skill request.");
            navigate("/login");
            return;
        }

        if (!form.title || !form.category || !form.description) {
            toast.error("Please fill in all required fields.");
            return;
        }

        setLoading(true);
        try {
            // Map frontend fields to backend schema
            const budgetOpt = BUDGET_OPTS.find((b) => b.label === form.budget);
            const payload = {
                title: form.title,
                skill: form.category,           // backend expects "skill"
                description: form.description,
                budgetMin: budgetOpt?.min || 0,
                budgetMax: budgetOpt?.max || 0,
                duration: parseInt(form.sessionLength, 10) || 60,
                tags: [form.category, form.experience, form.urgency].filter(Boolean),
            };

            await api.post("/skill-requests", payload);
            setSubmitted(true);
        } catch (err) {
            const msg = err?.response?.data?.message || "Failed to submit request. Please try again.";
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container py-14 animate-fade-in">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-10">
                    <span className="text-4xl">📝</span>
                    <h1 className="text-4xl font-black text-gray-900 mt-3 mb-2">Request a Skill</h1>
                    <p className="text-gray-500">Tell us what you want to learn. We'll match you with the best tutor.</p>
                </div>

                <div className="card">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title */}
                        <div>
                            <label className="label">What do you want to learn? <span className="text-red-400">*</span></label>
                            <input name="title" value={form.title} onChange={handleChange} className="input-field" placeholder="e.g. Build a React dashboard app" />
                        </div>

                        {/* Category */}
                        <div>
                            <label className="label">Category <span className="text-red-400">*</span></label>
                            <select name="category" value={form.category} onChange={handleChange} className="input-field">
                                <option value="">Select a category</option>
                                {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="label">Describe your goals <span className="text-red-400">*</span></label>
                            <textarea name="description" value={form.description} onChange={handleChange} rows={4}
                                className="input-field resize-none" placeholder="What specific topics do you want to cover? What's your current skill level? Any particular outcome you're working towards?" />
                        </div>

                        {/* Experience */}
                        <div>
                            <label className="label">Your experience level</label>
                            <div className="grid grid-cols-3 gap-3">
                                {[["beginner", "🌱", "Beginner"], ["intermediate", "📈", "Intermediate"], ["advanced", "🚀", "Advanced"]].map(([val, emoji, lbl]) => (
                                    <button key={val} type="button" onClick={() => setForm((f) => ({ ...f, experience: val }))}
                                        className={`p-3 rounded-2xl border-2 text-center transition-all ${form.experience === val ? "border-primary-400 bg-primary-50 text-primary-700" : "border-gray-200 hover:border-primary-200"}`}>
                                        <div className="text-2xl mb-1">{emoji}</div>
                                        <div className="text-sm font-semibold">{lbl}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Urgency */}
                        <div>
                            <label className="label">Urgency</label>
                            <div className="grid grid-cols-3 gap-3">
                                {URGENCY_OPTS.map(({ value, label, desc }) => (
                                    <button key={value} type="button" onClick={() => setForm((f) => ({ ...f, urgency: value }))}
                                        className={`p-3 rounded-2xl border-2 text-left transition-all ${form.urgency === value ? "border-primary-400 bg-primary-50" : "border-gray-200 hover:border-primary-200"}`}>
                                        <div className="font-semibold text-sm text-gray-900">{label}</div>
                                        <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Budget + Session length */}
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="label">Budget range</label>
                                <select name="budget" value={form.budget} onChange={handleChange} className="input-field">
                                    <option value="">Any budget</option>
                                    {BUDGET_OPTS.map((b) => <option key={b.label} value={b.label}>{b.label}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="label">Session length</label>
                                <select name="sessionLength" value={form.sessionLength} onChange={handleChange} className="input-field">
                                    {[["30", "30 minutes"], ["60", "1 hour"], ["90", "1.5 hours"], ["120", "2 hours"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                                </select>
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-base">
                            {loading ? "Submitting..." : "Submit Request →"}
                        </button>
                    </form>
                </div>
            </div>

            {/* Success Modal */}
            <Modal isOpen={submitted} onClose={() => setSubmitted(false)} title="Request Submitted! 🎉">
                <div className="text-center py-4">
                    <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center text-4xl mx-auto mb-4">✅</div>
                    <h3 className="font-bold text-gray-900 text-xl mb-2">We're matching you now!</h3>
                    <p className="text-gray-500 mb-6">Our algorithm is finding the best tutors for your request. You'll receive match suggestions within a few minutes.</p>
                    <button onClick={() => { setSubmitted(false); navigate("/tutors"); }} className="btn-primary w-full">Explore Tutors Yourself →</button>
                </div>
            </Modal>
        </div>
    );
};

export default SkillRequest;
