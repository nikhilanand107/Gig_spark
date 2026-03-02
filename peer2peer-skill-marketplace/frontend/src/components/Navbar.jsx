import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";
import NotificationPanel from "./Navbar/NotificationPanel";

const AvatarPlaceholder = ({ name, size = "sm" }) => {
    const initials = name ? name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "U";
    const sizeClass = size === "sm" ? "w-8 h-8 text-xs" : "w-10 h-10 text-sm";
    const colors = ["from-primary-400 to-primary-600", "from-accent-400 to-accent-600", "from-violet-400 to-violet-600", "from-teal-400 to-teal-600"];
    const colorIdx = name ? name.charCodeAt(0) % colors.length : 0;
    return (
        <div className={`${sizeClass} rounded-full bg-gradient-to-br ${colors[colorIdx]} flex items-center justify-center text-white font-bold flex-shrink-0`}>
            {initials}
        </div>
    );
};

const Navbar = () => {
    const { user, logout } = useAuth();
    const { conversations } = useChat();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const totalUnread = conversations.reduce((sum, c) => sum + c.unread, 0);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => { setMenuOpen(false); setProfileOpen(false); }, [location]);

    const navLinks = [
        { to: "/tutors", label: "Browse Tutors" },
        ...(user?.role === "tutor"
            ? [{ to: "/add-skill", label: "Add Skill" }]
            : [{ to: "/request-skill", label: "Request Skill" }]),
    ];

    const handleLogout = () => { logout(); navigate("/"); };

    return (
        <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled || menuOpen ? "bg-white shadow-soft" : "bg-white/80 backdrop-blur-md"}`}>
            <nav className="page-container">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 font-extrabold text-xl">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-black">G</div>
                        <span className="gradient-text">GigSpark</span>
                    </Link>

                    {/* Desktop nav links */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map(({ to, label }) => (
                            <Link key={to} to={to} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${location.pathname === to ? "text-primary-600 bg-primary-50" : "text-gray-600 hover:text-primary-600 hover:bg-gray-50"}`}>
                                {label}
                            </Link>
                        ))}
                    </div>

                    {/* Right actions */}
                    <div className="flex items-center gap-3">
                        {user ? (
                            <>
                                {/* Chat icon */}
                                <Link to="/chat" className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors">
                                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                    {totalUnread > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-accent-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{totalUnread}</span>
                                    )}
                                </Link>

                                {/* Notifications */}
                                <NotificationPanel user={user} />

                                {/* Profile dropdown */}
                                <div className="relative">
                                    <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 transition-colors">
                                        <AvatarPlaceholder name={user.name} size="sm" />
                                        <svg className={`w-4 h-4 text-gray-400 transition-transform ${profileOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                    {profileOpen && (
                                        <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-card-hover border border-gray-100 py-2 animate-slide-up">
                                            <div className="px-4 py-2 border-b border-gray-100">
                                                <p className="font-semibold text-gray-900 text-sm">{user.name}</p>
                                                <p className="text-xs text-gray-400">{user.email}</p>
                                            </div>
                                            <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors">
                                                <span>📊</span> Dashboard
                                            </Link>
                                            <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors">
                                                <span>👤</span> Profile
                                            </Link>
                                            <Link to="/chat" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors">
                                                <span>💬</span> Messages
                                            </Link>
                                            <hr className="my-1 border-gray-100" />
                                            <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors">
                                                <span>🚪</span> Sign Out
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="hidden md:flex items-center gap-2">
                                <Link to="/login" className="btn-ghost text-sm py-2">Sign In</Link>
                                <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
                            </div>
                        )}

                        {/* Mobile menu button */}
                        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-xl hover:bg-gray-100">
                            <div className="w-5 flex flex-col gap-1">
                                <span className={`block h-0.5 bg-gray-700 transition-all ${menuOpen ? "rotate-45 translate-y-1.5" : ""}`} />
                                <span className={`block h-0.5 bg-gray-700 transition-all ${menuOpen ? "opacity-0" : ""}`} />
                                <span className={`block h-0.5 bg-gray-700 transition-all ${menuOpen ? "-rotate-45 -translate-y-1.5" : ""}`} />
                            </div>
                        </button>
                    </div>
                </div>

                {/* Mobile menu */}
                {menuOpen && (
                    <div className="md:hidden py-4 border-t border-gray-100 animate-slide-up">
                        {navLinks.map(({ to, label }) => (
                            <Link key={to} to={to} className="block px-4 py-3 text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl font-medium">{label}</Link>
                        ))}
                        {!user ? (
                            <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-gray-100">
                                <Link to="/login" className="btn-secondary text-center">Sign In</Link>
                                <Link to="/register" className="btn-primary text-center">Get Started</Link>
                            </div>
                        ) : (
                            <div className="mt-3 pt-3 border-t border-gray-100 space-y-1">
                                <Link to="/dashboard" className="block px-4 py-3 text-gray-700 hover:bg-primary-50 rounded-xl font-medium">Dashboard</Link>
                                <Link to="/profile" className="block px-4 py-3 text-gray-700 hover:bg-primary-50 rounded-xl font-medium">Profile</Link>
                                <Link to="/chat" className="block px-4 py-3 text-gray-700 hover:bg-primary-50 rounded-xl font-medium">Messages</Link>
                                <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl font-medium">Sign Out</button>
                            </div>
                        )}
                    </div>
                )}
            </nav>
        </header>
    );
};

export default Navbar;
