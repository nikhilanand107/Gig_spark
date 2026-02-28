import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const ROLES = [
    { value: "learner", label: "Learner", emoji: "📚", desc: "I want to learn new skills" },
    { value: "tutor", label: "Tutor", emoji: "🎓", desc: "I want to teach my skills" },
];

const RegisterForm = ({ onSuccess }) => {
    const { register } = useAuth();
    const [form, setForm] = useState({ name: "", email: "", password: "", role: "learner" });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password.length < 6) { toast.error("Password must be at least 6 characters."); return; }
        setLoading(true);
        try {
            await register(form);
            toast.success("Account created! Welcome to GigSpark 🚀");
            onSuccess?.();
        } catch (err) {
            toast.error("Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role selector */}
            <div>
                <label className="label">I am a...</label>
                <div className="grid grid-cols-2 gap-3">
                    {ROLES.map(({ value, label, emoji, desc }) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, role: value }))}
                            className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 ${form.role === value ? "border-primary-400 bg-primary-50" : "border-gray-200 hover:border-primary-200 hover:bg-gray-50"}`}
                        >
                            <div className="text-2xl mb-1">{emoji}</div>
                            <div className="font-semibold text-sm text-gray-900">{label}</div>
                            <div className="text-xs text-gray-500">{desc}</div>
                        </button>
                    ))}
                </div>
            </div>
            <div>
                <label className="label" htmlFor="name">Full name</label>
                <input id="name" name="name" type="text" required value={form.name} onChange={handleChange}
                    className="input-field" placeholder="Jane Doe" />
            </div>
            <div>
                <label className="label" htmlFor="reg-email">Email address</label>
                <input id="reg-email" name="email" type="email" required value={form.email} onChange={handleChange}
                    className="input-field" placeholder="you@example.com" />
            </div>
            <div>
                <label className="label" htmlFor="reg-password">Password</label>
                <input id="reg-password" name="password" type="password" required value={form.password} onChange={handleChange}
                    className="input-field" placeholder="Minimum 6 characters" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? (
                    <span className="flex items-center gap-2">
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                        </svg>
                        Creating account...
                    </span>
                ) : "Create Account →"}
            </button>
        </form>
    );
};

export default RegisterForm;
