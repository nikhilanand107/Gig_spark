import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardSidebar from "../components/Dashboard/DashboardSidebar";
import StatsCard from "../components/Dashboard/StatsCard";
import sessionService from "../services/sessionService";

const DashboardPage = () => {
    const { user } = useAuth();
    const [sessions, setSessions] = useState([]);

    useEffect(() => {
        const fetchSessions = () => {
            sessionService.getUserSessions().then((data) => setSessions(Array.isArray(data) ? data : []));
        };
        fetchSessions();
        const interval = setInterval(fetchSessions, 15000); // 15s poll
        return () => clearInterval(interval);
    }, []);

    const upcomingSessions = sessions.filter((s) => ["pending", "confirmed"].includes(s.status));
    const completedSessions = sessions.filter((s) => s.status === "completed");

    const formatSessDate = (d) => new Date(d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    const formatSessTime = (d) => new Date(d).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

    return (
        <div className="page-container py-10 animate-fade-in">
            <div className="flex gap-8">
                <DashboardSidebar />

                <main className="flex-1 min-w-0 space-y-8">
                    {/* Welcome */}
                    <div className="bg-gradient-to-r from-primary-600 to-violet-600 rounded-3xl p-8 text-white">
                        <h1 className="text-2xl font-black mb-1">Welcome back, {user?.name?.split(" ")[0]}! 👋</h1>
                        <p className="text-primary-200">You have {upcomingSessions.length} upcoming session{upcomingSessions.length !== 1 ? "s" : ""}. Keep learning!</p>
                        <Link to="/tutors" className="inline-block mt-4 bg-white text-primary-700 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors">
                            Book Another Session →
                        </Link>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatsCard label="Sessions Booked" value={sessions.length} icon="📅" trend={12} color="primary" />
                        <StatsCard label="Hours Learned" value={`${sessions.reduce((s, s2) => s + (parseInt(s2.duration) || 60), 0) / 60 | 0}h`} icon="⏱️" trend={8} color="violet" />
                        <StatsCard label="Skills Explored" value="3" icon="🎯" color="accent" />
                        <StatsCard label="Avg. Rating Given" value="4.8 ★" icon="⭐" color="emerald" />
                    </div>

                    {/* Upcoming Sessions */}
                    <div className="bg-white rounded-3xl shadow-card p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-gray-900">Upcoming Sessions</h2>
                            <Link to="/tutors" className="text-sm text-primary-600 font-medium hover:underline">+ Book New</Link>
                        </div>
                        {upcomingSessions.length === 0 ? (
                            <div className="text-center py-10">
                                <div className="text-4xl mb-3">📭</div>
                                <p className="font-semibold text-gray-700">No upcoming sessions</p>
                                <p className="text-sm text-gray-400 mt-1">Book a session to get started</p>
                                <Link to="/tutors" className="btn-primary mt-4 inline-block">Find a Tutor</Link>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {upcomingSessions.map((sess) => (
                                    <div key={sess._id} className={`flex items-center gap-4 p-4 rounded-2xl border ${sess.status === "confirmed" ? "bg-primary-50 border-primary-100" : "bg-orange-50/50 border-orange-100"}`}>
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${sess.status === "confirmed" ? "bg-primary-500" : "bg-orange-400"}`}>
                                            {(sess.tutor.name || "T").slice(0, 1)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-gray-900">{sess.title || sess.skill}</p>
                                            <p className="text-sm text-gray-500">
                                                with {sess.tutor.name} · {formatSessDate(sess.scheduledAt)} at {formatSessTime(sess.scheduledAt)}
                                            </p>
                                        </div>
                                        <span className={`badge ${sess.status === "confirmed" ? "bg-primary-100 text-primary-700" : "bg-orange-100 text-orange-700 animate-pulse"}`}>
                                            {sess.status === "confirmed" ? "Confirmed" : "Pending Approval"}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Session history */}
                    {completedSessions.length > 0 && (
                        <div className="bg-white rounded-3xl shadow-card p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-6">Past Sessions</h2>
                            <div className="space-y-3">
                                {completedSessions.map((sess) => (
                                    <div key={sess._id} className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                            {(sess.tutor.name || "T").slice(0, 1)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-gray-900">{sess.title || sess.skill}</p>
                                            <p className="text-sm text-gray-500">with {sess.tutor.name} · {formatSessDate(sess.scheduledAt)}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="badge bg-emerald-100 text-emerald-700">Completed</span>
                                            <Link to={`/tutors/${sess.tutor._id}`} className="btn-ghost text-xs py-1.5">Book Again</Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Quick actions */}
                    <div className="grid sm:grid-cols-3 gap-4">
                        {[
                            { icon: "🔍", label: "Browse Tutors", desc: "Find your next expert", to: "/tutors", color: "bg-primary-50 text-primary-700" },
                            { icon: "📝", label: "Request a Skill", desc: "Get matched instantly", to: "/request-skill", color: "bg-violet-50 text-violet-700" },
                            { icon: "💬", label: "Open Chat", desc: "Message your tutors", to: "/chat", color: "bg-orange-50 text-orange-700" },
                        ].map(({ icon, label, desc, to, color }) => (
                            <Link key={to} to={to} className="flex items-center gap-4 p-5 bg-white rounded-2xl shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all">
                                <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center text-2xl`}>{icon}</div>
                                <div>
                                    <p className="font-bold text-gray-900 text-sm">{label}</p>
                                    <p className="text-xs text-gray-500">{desc}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardPage;
