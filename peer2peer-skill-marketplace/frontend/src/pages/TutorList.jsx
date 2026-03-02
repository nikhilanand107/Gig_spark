import React, { useState, useEffect } from "react";
import TutorCard from "../components/TutorCard";
import sessionService from "../services/sessionService";

const CATEGORIES = ["All", "Web Dev", "Data Science", "Design", "Mobile", "DevOps", "AI / ML", "Languages"];
const SORT_OPTIONS = ["Top Rated", "Lowest Price", "Most Sessions", "Newest"];

const TutorList = () => {
    const [tutors, setTutors] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [sort, setSort] = useState("Top Rated");
    const [maxRate, setMaxRate] = useState(200);
    const [onlineOnly, setOnlineOnly] = useState(false);

    useEffect(() => {
        sessionService.getTutors().then((data) => { setTutors(Array.isArray(data) ? data : []); setLoading(false); });
    }, []);

    useEffect(() => {
        let result = [...tutors];
        if (search) result = result.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()) || t.skill.toLowerCase().includes(search.toLowerCase()) || t.tags.some((tag) => tag.toLowerCase().includes(search.toLowerCase())));
        if (onlineOnly) result = result.filter((t) => t.online);
        result = result.filter((t) => t.hourlyRate <= maxRate);
        if (sort === "Top Rated") result.sort((a, b) => b.rating - a.rating);
        else if (sort === "Lowest Price") result.sort((a, b) => a.hourlyRate - b.hourlyRate);
        else if (sort === "Most Sessions") result.sort((a, b) => b.sessions - a.sessions);
        setFiltered(result);
    }, [tutors, search, category, sort, maxRate, onlineOnly]);

    return (
        <div className="page-container py-12 animate-fade-in">
            {/* Header */}
            <div className="mb-10">
                <h1 className="text-4xl font-black text-gray-900 mb-2">Find Your Tutor</h1>
                <p className="text-gray-500">Browse {tutors.length} verified experts ready to teach</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar filters */}
                <aside className="w-full lg:w-64 flex-shrink-0">
                    <div className="bg-white rounded-3xl shadow-card p-6 sticky top-24 space-y-6">
                        <h3 className="font-bold text-gray-900">Filters</h3>

                        {/* Search */}
                        <div>
                            <label className="label">Search</label>
                            <div className="relative">
                                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input type="text" placeholder="Name, skill, tag..." value={search} onChange={(e) => setSearch(e.target.value)}
                                    className="input-field pl-10 text-sm" />
                            </div>
                        </div>

                        {/* Category */}
                        <div>
                            <label className="label">Category</label>
                            <div className="flex flex-wrap gap-2">
                                {CATEGORIES.map((cat) => (
                                    <button key={cat} onClick={() => setCategory(cat)}
                                        className={`badge cursor-pointer transition-all ${category === cat ? "bg-primary-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-primary-50 hover:text-primary-600"}`}>
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Price range */}
                        <div>
                            <label className="label">Max Rate: <span className="text-primary-600 font-semibold">${maxRate}/hr</span></label>
                            <input type="range" min="20" max="200" step="5" value={maxRate} onChange={(e) => setMaxRate(+e.target.value)}
                                className="w-full accent-primary-500 mt-1" />
                            <div className="flex justify-between text-xs text-gray-400 mt-1"><span>$20</span><span>$200</span></div>
                        </div>

                        {/* Online only */}
                        <label className="flex items-center gap-3 cursor-pointer">
                            <div className={`w-10 h-6 rounded-full transition-colors ${onlineOnly ? "bg-primary-500" : "bg-gray-200"}`} onClick={() => setOnlineOnly(!onlineOnly)}>
                                <div className={`w-4 h-4 bg-white rounded-full shadow mt-1 transition-transform ${onlineOnly ? "translate-x-5" : "translate-x-1"}`} />
                            </div>
                            <span className="text-sm font-medium text-gray-700">Online only</span>
                        </label>

                        <button onClick={() => { setSearch(""); setCategory("All"); setMaxRate(200); setOnlineOnly(false); }}
                            className="btn-ghost text-sm w-full">Reset Filters</button>
                    </div>
                </aside>

                {/* Results */}
                <div className="flex-1 min-w-0">
                    {/* Sort bar */}
                    <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                        <p className="text-sm text-gray-500 font-medium">{filtered.length} tutors found</p>
                        <div className="flex gap-2">
                            {SORT_OPTIONS.map((opt) => (
                                <button key={opt} onClick={() => setSort(opt)}
                                    className={`text-xs font-medium px-3 py-1.5 rounded-xl transition-all ${sort === opt ? "bg-primary-100 text-primary-700" : "text-gray-500 hover:bg-gray-100"}`}>
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="bg-white rounded-3xl p-6 shadow-card animate-pulse">
                                    <div className="flex gap-4 mb-4">
                                        <div className="w-14 h-14 rounded-2xl bg-gray-200" />
                                        <div className="flex-1 space-y-2"><div className="h-4 bg-gray-200 rounded w-3/4" /><div className="h-3 bg-gray-200 rounded w-1/2" /></div>
                                    </div>
                                    <div className="space-y-2"><div className="h-3 bg-gray-200 rounded" /><div className="h-3 bg-gray-200 rounded w-5/6" /></div>
                                </div>
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-20">
                            <div className="text-6xl mb-4">🔍</div>
                            <h3 className="font-bold text-gray-900 mb-2">No tutors found</h3>
                            <p className="text-gray-500">Try adjusting your filters or search terms</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filtered.map((tutor) => <TutorCard key={tutor.id} tutor={tutor} />)}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TutorList;
