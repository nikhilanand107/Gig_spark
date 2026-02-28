import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TutorCard from "../components/TutorCard";
import sessionService from "../services/sessionService";

const HERO_SKILLS = ["React Development", "Machine Learning", "UI/UX Design", "Python", "iOS Apps", "DevOps"];

const FEATURES = [
    { icon: "🎯", title: "Find Your Tutor", desc: "Browse hundreds of verified tutors across 50+ skill categories." },
    { icon: "📅", title: "Book Instantly", desc: "Schedule a live 1-on-1 session in seconds, any time zone." },
    { icon: "💬", title: "Chat Directly", desc: "Message your tutor before and after sessions to stay on track." },
    { icon: "🏆", title: "Track Progress", desc: "Get ratings, certificates, and a skills portfolio to show employers." },
];

const CATEGORIES = [
    { label: "Web Dev", emoji: "🌐", count: 248 },
    { label: "Data Science", emoji: "📊", count: 182 },
    { label: "Design", emoji: "🎨", count: 134 },
    { label: "Mobile", emoji: "📱", count: 96 },
    { label: "DevOps", emoji: "⚙️", count: 78 },
    { label: "AI / ML", emoji: "🤖", count: 112 },
    { label: "Languages", emoji: "🌍", count: 65 },
    { label: "Finance", emoji: "💰", count: 54 },
];

const STATS = [
    { label: "Active Tutors", value: "2,400+" },
    { label: "Skills Taught", value: "500+" },
    { label: "Sessions Booked", value: "48K+" },
    { label: "Learner Rating", value: "4.9 ★" },
];

let skillIdx = 0;

const Home = () => {
    const [tutors, setTutors] = useState([]);
    const [currentSkill, setCurrentSkill] = useState(0);

    useEffect(() => {
        sessionService.getTutors().then((data) => setTutors(data.slice(0, 3)));
        const interval = setInterval(() => {
            setCurrentSkill((i) => (i + 1) % HERO_SKILLS.length);
        }, 2200);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="animate-fade-in">
            {/* ── HERO ─────────────────────────────────────────────── */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-900 to-violet-900 text-white py-28 px-4">
                {/* Decorative blobs */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />

                <div className="page-container relative z-10 text-center">
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-sm font-medium text-primary-200 mb-6 backdrop-blur-sm border border-white/10">
                        🚀 The #1 Peer-to-Peer Skill Marketplace
                    </span>

                    <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
                        Learn anything from<br />
                        <span className="bg-gradient-to-r from-primary-300 via-violet-300 to-accent-300 bg-clip-text text-transparent transition-all duration-500">
                            {HERO_SKILLS[currentSkill]}
                        </span>
                    </h1>

                    <p className="text-lg md:text-xl text-primary-200 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Connect with real experts. Book 1-on-1 sessions. Grow your skills — on your schedule.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link to="/tutors" className="btn-primary text-base px-8 py-4 rounded-2xl shadow-2xl">
                            Find a Tutor →
                        </Link>
                        <Link to="/register" className="px-8 py-4 rounded-2xl font-semibold text-white border-2 border-white/20 hover:bg-white/10 transition-all duration-200 text-base">
                            Become a Tutor
                        </Link>
                    </div>

                    {/* Stats bar */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 pt-10 border-t border-white/10">
                        {STATS.map(({ label, value }) => (
                            <div key={label} className="text-center">
                                <p className="text-3xl md:text-4xl font-black text-white">{value}</p>
                                <p className="text-sm text-primary-300 mt-1">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CATEGORIES ───────────────────────────────────────── */}
            <section className="py-20 px-4 bg-white">
                <div className="page-container">
                    <div className="text-center mb-12">
                        <h2 className="section-title">Browse by Category</h2>
                        <p className="section-subtitle">Over 500 skills taught by industry experts</p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                        {CATEGORIES.map(({ label, emoji, count }) => (
                            <Link key={label} to={`/tutors?category=${label}`}
                                className="flex flex-col items-center gap-2 p-5 rounded-2xl bg-gray-50 hover:bg-primary-50 hover:shadow-card transition-all duration-200 group text-center">
                                <span className="text-3xl group-hover:scale-110 transition-transform">{emoji}</span>
                                <span className="font-semibold text-sm text-gray-800 group-hover:text-primary-700">{label}</span>
                                <span className="text-xs text-gray-400">{count} tutors</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── HOW IT WORKS ─────────────────────────────────────── */}
            <section className="py-20 px-4 bg-gradient-to-br from-gray-50 to-primary-50/40">
                <div className="page-container">
                    <div className="text-center mb-14">
                        <h2 className="section-title">How GigSpark Works</h2>
                        <p className="section-subtitle">From discovery to skill mastery in 4 simple steps</p>
                    </div>
                    <div className="grid md:grid-cols-4 gap-8">
                        {FEATURES.map(({ icon, title, desc }, i) => (
                            <div key={title} className="flex flex-col items-center text-center gap-4 group">
                                <div className="relative">
                                    <div className="w-16 h-16 rounded-3xl bg-white shadow-card flex items-center justify-center text-3xl group-hover:shadow-card-hover group-hover:-translate-y-1 transition-all duration-300">
                                        {icon}
                                    </div>
                                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary-500 text-white text-xs font-bold flex items-center justify-center">{i + 1}</div>
                                </div>
                                <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── FEATURED TUTORS ──────────────────────────────────── */}
            <section className="py-20 px-4 bg-white">
                <div className="page-container">
                    <div className="flex items-end justify-between mb-12">
                        <div>
                            <h2 className="section-title mb-2">Top Tutors This Week</h2>
                            <p className="text-gray-500">Hand-picked by our community</p>
                        </div>
                        <Link to="/tutors" className="btn-secondary hidden sm:flex">View All →</Link>
                    </div>
                    <div className="grid md:grid-cols-3 gap-6">
                        {tutors.map((tutor) => <TutorCard key={tutor.id} tutor={tutor} />)}
                    </div>
                    <div className="text-center mt-8 sm:hidden">
                        <Link to="/tutors" className="btn-primary">View All Tutors</Link>
                    </div>
                </div>
            </section>

            {/* ── CTA ──────────────────────────────────────────────── */}
            <section className="py-20 px-4">
                <div className="page-container">
                    <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-violet-700 rounded-4xl p-12 md:p-16 text-center text-white shadow-2xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.1),transparent_60%)]" />
                        <h2 className="text-4xl md:text-5xl font-black mb-4 relative z-10">Ready to start learning?</h2>
                        <p className="text-primary-200 text-lg mb-8 max-w-xl mx-auto relative z-10">Join 50,000+ learners already growing with GigSpark. Your first session is on us.</p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
                            <Link to="/register" className="bg-white text-primary-700 btn-primary hover:bg-gray-50">Get Started — It's Free</Link>
                            <Link to="/tutors" className="text-white border-2 border-white/30 px-8 py-3 rounded-2xl font-semibold hover:bg-white/10 transition-all">Browse Tutors</Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
