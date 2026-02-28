import React from "react";
import { Link, useNavigate } from "react-router-dom";
import LoginForm from "../components/Auth/LoginForm";

const LoginPage = () => {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen flex animate-fade-in">
            {/* Left decorative panel */}
            <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-primary-700 via-primary-800 to-violet-900 text-white flex-col justify-center items-center p-16 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl" />
                <div className="relative z-10 text-center max-w-sm">
                    <Link to="/" className="flex items-center gap-2 font-extrabold text-2xl mb-12 justify-center">
                        <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-xl font-black">G</div>
                        GigSpark
                    </Link>
                    <h2 className="text-4xl font-black mb-4">Welcome back!</h2>
                    <p className="text-primary-200 leading-relaxed">Continue your learning journey. Your next session is waiting.</p>
                    <div className="mt-12 grid grid-cols-2 gap-6 text-center">
                        <div><p className="text-3xl font-black">4.9★</p><p className="text-sm text-primary-300">Avg. rating</p></div>
                        <div><p className="text-3xl font-black">2.4K</p><p className="text-sm text-primary-300">Expert tutors</p></div>
                    </div>
                </div>
            </div>

            {/* Right form panel */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
                <div className="w-full max-w-md">
                    <div className="mb-8">
                        <Link to="/" className="lg:hidden flex items-center gap-2 font-extrabold text-xl mb-8 text-primary-700">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm">G</div>
                            GigSpark
                        </Link>
                        <h1 className="text-3xl font-black text-gray-900 mb-1">Sign in</h1>
                        <p className="text-gray-500">Don't have an account? <Link to="/register" className="text-primary-600 font-semibold hover:underline">Sign up free</Link></p>
                    </div>
                    <div className="bg-white rounded-3xl shadow-card p-8">
                        <LoginForm onSuccess={() => navigate("/dashboard")} />
                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
                            <div className="relative flex justify-center text-sm"><span className="px-3 bg-white text-gray-400">or continue with</span></div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <button className="btn-secondary gap-2 text-sm py-2.5 justify-center">
                                <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                                Google
                            </button>
                            <button className="btn-secondary gap-2 text-sm py-2.5 justify-center">
                                <svg className="w-4 h-4 text-gray-800" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" /></svg>
                                GitHub
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
