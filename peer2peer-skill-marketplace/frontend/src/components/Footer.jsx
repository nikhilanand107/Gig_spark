import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
    const year = new Date().getFullYear();

    const links = {
        Product: [
            { label: "Browse Tutors", to: "/tutors" },
            { label: "Request a Skill", to: "/request-skill" },
            { label: "How It Works", to: "/" },
            { label: "Pricing", to: "/" },
        ],
        Company: [
            { label: "About Us", to: "/" },
            { label: "Blog", to: "/" },
            { label: "Careers", to: "/" },
            { label: "Press", to: "/" },
        ],
        Support: [
            { label: "Help Center", to: "/" },
            { label: "Safety", to: "/" },
            { label: "Terms of Service", to: "/" },
            { label: "Privacy Policy", to: "/" },
        ],
    };

    return (
        <footer className="bg-gray-950 text-gray-300">
            <div className="page-container py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
                    {/* Brand */}
                    <div className="lg:col-span-2">
                        <Link to="/" className="flex items-center gap-2 font-extrabold text-xl mb-4">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-black">G</div>
                            <span className="text-white">GigSpark</span>
                        </Link>
                        <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                            The peer-to-peer marketplace connecting curious learners with skilled tutors worldwide. Learn anything, teach anything.
                        </p>
                        <div className="flex gap-3 mt-6">
                            {[
                                { icon: "𝕏", label: "Twitter" },
                                { icon: "in", label: "LinkedIn" },
                                { icon: "ig", label: "Instagram" },
                                { icon: "▶", label: "YouTube" },
                            ].map(({ icon, label }) => (
                                <button key={label} aria-label={label} className="w-9 h-9 rounded-xl bg-gray-800 hover:bg-primary-600 transition-colors flex items-center justify-center text-xs font-bold text-gray-400 hover:text-white">
                                    {icon}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Link columns */}
                    {Object.entries(links).map(([title, items]) => (
                        <div key={title}>
                            <h4 className="text-white font-semibold mb-4">{title}</h4>
                            <ul className="space-y-2">
                                {items.map(({ label, to }) => (
                                    <li key={label}>
                                        <Link to={to} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                                            {label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-gray-500">© {year} GigSpark. All rights reserved.</p>
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-slow" />
                            All systems operational
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
