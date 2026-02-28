import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardSidebar from "../components/Dashboard/DashboardSidebar";
import { StarRating } from "../components/TutorCard";
import toast from "react-hot-toast";
import Modal from "../components/Modal";

const ProfilePage = () => {
    const { user, updateUser } = useAuth();
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ name: user?.name || "", bio: user?.bio || "", skills: (user?.skills || []).join(", "), hourlyRate: "45", role: user?.role || "learner" });
    const [reviewModal, setReviewModal] = useState(false);
    const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
    const [reviews] = useState([
        { id: "r1", reviewer: "Alice W.", rating: 5, comment: "Great session!", date: "2026-02-15" },
        { id: "r2", reviewer: "Bob K.", rating: 4, comment: "Very helpful, would book again.", date: "2026-01-30" },
    ]);

    const handleSave = (e) => {
        e.preventDefault();
        updateUser({ ...user, ...form, skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean) });
        toast.success("Profile updated!");
        setEditing(false);
    };

    return (
        <div className="page-container py-10 animate-fade-in">
            <div className="flex gap-8">
                <DashboardSidebar />
                <main className="flex-1 min-w-0 space-y-6">
                    {/* Profile Header */}
                    <div className="bg-white rounded-3xl shadow-card overflow-hidden">
                        <div className="h-28 bg-gradient-to-r from-primary-500 via-violet-500 to-accent-500" />
                        <div className="px-6 pb-6">
                            <div className="flex items-end gap-4 flex-wrap -mt-9 mb-4">
                                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-3xl font-bold ring-4 ring-white">
                                    {user?.name?.slice(0, 1).toUpperCase()}
                                </div>
                                <div className="flex-1 pb-2">
                                    <h1 className="text-2xl font-black text-gray-900">{user?.name}</h1>
                                    <p className="text-gray-500 text-sm">{user?.email}</p>
                                </div>
                                <button onClick={() => setEditing(!editing)} className="btn-secondary text-sm mb-2">
                                    {editing ? "Cancel" : "Edit Profile"}
                                </button>
                            </div>

                            {!editing ? (
                                <div className="space-y-4">
                                    <p className="text-gray-600">{user?.bio || "No bio yet. Click 'Edit Profile' to add one."}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {(user?.skills || []).map((s) => <span key={s} className="badge bg-primary-50 text-primary-600">{s}</span>)}
                                    </div>
                                    <div className="flex items-center gap-6 pt-4 border-t border-gray-100 text-sm text-gray-500">
                                        <span className="capitalize flex items-center gap-1.5"><span className="badge bg-primary-50 text-primary-600">{user?.role}</span></span>
                                        <span className="flex items-center gap-1"><StarRating rating={4.9} /><span className="text-gray-700 font-medium ml-1">4.9</span></span>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleSave} className="space-y-4 max-w-lg">
                                    <div><label className="label">Name</label><input className="input-field" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} /></div>
                                    <div><label className="label">Bio</label><textarea className="input-field resize-none" rows={3} value={form.bio} onChange={(e) => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell learners about yourself..." /></div>
                                    <div><label className="label">Skills (comma-separated)</label><input className="input-field" value={form.skills} onChange={(e) => setForm(f => ({ ...f, skills: e.target.value }))} placeholder="React, Python, Figma" /></div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="label">Role</label>
                                            <select className="input-field" value={form.role} onChange={(e) => setForm(f => ({ ...f, role: e.target.value }))}>
                                                <option value="learner">Learner</option>
                                                <option value="tutor">Tutor</option>
                                            </select>
                                        </div>
                                        {form.role === "tutor" && (
                                            <div><label className="label">Hourly Rate ($)</label><input type="number" className="input-field" value={form.hourlyRate} onChange={(e) => setForm(f => ({ ...f, hourlyRate: e.target.value }))} /></div>
                                        )}
                                    </div>
                                    <button type="submit" className="btn-primary">Save Changes</button>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Reviews */}
                    <div className="bg-white rounded-3xl shadow-card p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-gray-900">Reviews ({reviews.length})</h2>
                            <button onClick={() => setReviewModal(true)} className="btn-secondary text-sm">+ Leave a Review</button>
                        </div>
                        <div className="space-y-4">
                            {reviews.map((r) => (
                                <div key={r.id} className="flex gap-3 p-4 rounded-2xl bg-gray-50">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                        {r.reviewer.slice(0, 1)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-semibold text-sm text-gray-900">{r.reviewer}</span>
                                            <StarRating rating={r.rating} />
                                            <span className="text-xs text-gray-400">{r.date}</span>
                                        </div>
                                        <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </main>
            </div>

            {/* Review modal */}
            <Modal isOpen={reviewModal} onClose={() => setReviewModal(false)} title="Leave a Review">
                <div className="space-y-4">
                    <div>
                        <label className="label">Rating</label>
                        <div className="flex gap-2 mt-2">
                            {[1, 2, 3, 4, 5].map((n) => (
                                <button key={n} type="button" onClick={() => setNewReview((r) => ({ ...r, rating: n }))}
                                    className={`text-2xl transition-transform ${n <= newReview.rating ? "scale-110" : "opacity-30"}`}>⭐</button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="label">Comment</label>
                        <textarea rows={4} value={newReview.comment} onChange={(e) => setNewReview((r) => ({ ...r, comment: e.target.value }))}
                            className="input-field resize-none" placeholder="Share your experience..." />
                    </div>
                    <button onClick={() => { toast.success("Review submitted! Thank you."); setReviewModal(false); }} className="btn-primary w-full">Submit Review</button>
                </div>
            </Modal>
        </div>
    );
};

export default ProfilePage;
