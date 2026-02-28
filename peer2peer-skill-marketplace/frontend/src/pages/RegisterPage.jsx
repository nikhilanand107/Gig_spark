import React from "react";
import { Link, useNavigate } from "react-router-dom";
import RegisterForm from "../components/Auth/RegisterForm";

const TESTIMONIALS = [
    { text: "Landed my first dev job after 3 sessions with Sarah. Absolutely life-changing!", name: "Priya M.", role: "Junior Developer" },
    { text: "Best way to learn real skills from real people. No fluff, no courses, just results.", name: "Alex D.", role: "ML Engineer" },
];

const RegisterPage = () => {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen flex animate-fade-in">
            {/* Left decorative */}
            <div className="hidden lg:flex w-2/5 bg-gradient-to-br from-violet-700 via-primary-800 to-primary-900 text-white flex-col justify-center p-16 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(249,115,22,0.15),transparent_60%)]" />
                <Link to="/" className="flex items-center gap-2 font-extrabold text-2xl mb-16 relative z-10">
                    <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-xl font-black">G</div>
                    GigSpark
                </Link>
                <div className="relative z-10">
                    <h2 className="text-4xl font-black mb-3">Join 50,000+<br />learners today</h2>
                    <p className="text-primary-200 mb-10">Free to join. Book your first session risk-free.</p>
                    <div className="space-y-4">
                        {TESTIMONIALS.map(({ text, name, role }) => (
                            <div key={name} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                                <p className="text-sm text-primary-100 italic mb-3">"{text}"</p>
                                <div>
                                    <p className="font-semibold text-sm">{name}</p>
                                    <p className="text-xs text-primary-300">{role}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-50 overflow-y-auto">
                <div className="w-full max-w-md py-8">
                    <div className="mb-8">
                        <Link to="/" className="lg:hidden flex items-center gap-2 font-extrabold text-xl mb-8 text-primary-700">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm">G</div>
                            GigSpark
                        </Link>
                        <h1 className="text-3xl font-black text-gray-900 mb-1">Create an account</h1>
                        <p className="text-gray-500">Already have one? <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign in</Link></p>
                    </div>
                    <div className="bg-white rounded-3xl shadow-card p-8">
                        <RegisterForm onSuccess={() => navigate("/dashboard")} />
                    </div>
                    <p className="text-xs text-gray-400 text-center mt-4">By creating an account you agree to our <button className="underline">Terms</button> and <button className="underline">Privacy Policy</button>.</p>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
