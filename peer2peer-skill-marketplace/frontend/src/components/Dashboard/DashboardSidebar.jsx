import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const getNavItems = (role) => [
    { to: "/dashboard", label: "Overview", icon: "📊" },
    { to: "/tutors", label: "Browse Tutors", icon: "🔍" },
    { to: "/chat", label: "Messages", icon: "💬" },
    { to: "/profile", label: "My Profile", icon: "👤" },
    ...(role === "tutor"
        ? [{ to: "/add-skill", label: "Add Skill", icon: "📝" }]
        : [{ to: "/request-skill", label: "Request Skill", icon: "📝" }]),
];

const DashboardSidebar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    return (
        <aside className="w-64 flex-shrink-0 bg-white rounded-3xl shadow-card p-6 flex flex-col gap-4 h-fit sticky top-24">
            {/* User info */}
            <div className="flex flex-col items-center text-center gap-2 pb-4 border-b border-gray-100">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-2xl font-bold">
                    {user?.name?.slice(0, 1).toUpperCase()}
                </div>
                <div>
                    <p className="font-bold text-gray-900">{user?.name}</p>
                    <span className="badge bg-primary-50 text-primary-600 mt-1">{user?.role || "learner"}</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex flex-col gap-1">
                {getNavItems(user?.role).map(({ to, label, icon }) => {
                    const active = location.pathname === to;
                    return (
                        <Link
                            key={to}
                            to={to}
                            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${active ? "bg-primary-50 text-primary-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                }`}
                        >
                            <span>{icon}</span>
                            {label}
                            {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Logout */}
            <button
                onClick={logout}
                className="mt-auto flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
                <span>🚪</span> Sign Out
            </button>
        </aside>
    );
};

export default DashboardSidebar;
