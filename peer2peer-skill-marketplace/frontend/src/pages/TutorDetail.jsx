import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";
import sessionService from "../services/sessionService";
import userService from "../services/userService";
import ProfileCard from "../components/Profile/ProfileCard";
import VideoPlayer from "../components/VideoPlayer/VideoPlayer";
import Modal from "../components/Modal";
import toast from "react-hot-toast";

const DEMO_VIDEOS = [
    { title: "Intro to React Hooks", src: "https://www.youtube.com/embed/dpw9EHDh2bM" },
    { title: "Building a REST API", src: "https://www.youtube.com/embed/pKd0Rpw7O48" },
];

const TutorDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const { getOrCreateConversation } = useChat();
    const navigate = useNavigate();
    const [tutor, setTutor] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [activeVideo, setActiveVideo] = useState(0);
    const [reviewModal, setReviewModal] = useState(false);
    const [newReview, setNewReview] = useState({ rating: 5, comment: "" });

    useEffect(() => {
        sessionService.getTutorById(id).then(setTutor);
        userService.getReviews(id).then(setReviews);
    }, [id]);

    const handleSubmitReview = async () => {
        if (!newReview.comment) { toast.error("Please write a comment."); return; }
        try {
            const created = await userService.submitReview({ tutorId: id, ...newReview });
            setReviews((r) => [{ ...created, reviewer: user?.name || "Anonymous", date: new Date().toISOString().split("T")[0] }, ...r]);
            toast.success("Review submitted!");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to submit review.");
        }
        setReviewModal(false);
        setNewReview({ rating: 5, comment: "" });
    };

    const handleMessage = async () => {
        if (!user) { navigate("/login"); return; }
        await getOrCreateConversation(id);
        navigate("/chat");
    };

    if (!tutor) return (
        <div className="page-container py-20 flex items-center justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
        </div>
    );

    return (
        <div className="page-container py-12 animate-fade-in">
            {/* Breadcrumb */}
            <nav className="text-sm text-gray-400 mb-8">
                <Link to="/tutors" className="hover:text-primary-600 transition-colors">Browse Tutors</Link>
                <span className="mx-2">›</span>
                <span className="text-gray-700 font-medium">{tutor.name}</span>
            </nav>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Profile card (1/3) */}
                <div className="space-y-4">
                    <ProfileCard tutor={tutor} reviews={reviews} />
                    <div className="space-y-3">
                        {user ? (
                            <Link to={`/booking/${tutor.id}`} className="btn-primary w-full text-center py-4 text-base">
                                📅 Book a Session — ${tutor.hourlyRate}/hr
                            </Link>
                        ) : (
                            <Link to="/register" className="btn-primary w-full text-center py-4 text-base">
                                Sign Up to Book
                            </Link>
                        )}
                        <button onClick={handleMessage} className="btn-secondary w-full text-center">
                            💬 Send Message
                        </button>
                    </div>
                </div>

                {/* Main content (2/3) */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Demo Videos */}
                    <div className="bg-white rounded-3xl shadow-card p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-5">🎬 Demo Sessions</h2>
                        {/* Tabs */}
                        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
                            {DEMO_VIDEOS.map((v, i) => (
                                <button key={i} onClick={() => setActiveVideo(i)}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeVideo === i ? "bg-primary-100 text-primary-700" : "text-gray-500 hover:bg-gray-100"}`}>
                                    {v.title}
                                </button>
                            ))}
                        </div>
                        <VideoPlayer src={DEMO_VIDEOS[activeVideo].src} title={DEMO_VIDEOS[activeVideo].title} />
                    </div>

                    {/* Skills & specializations */}
                    <div className="bg-white rounded-3xl shadow-card p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-5">🎯 Skills & Specializations</h2>
                        <div className="flex flex-wrap gap-2">
                            {tutor.tags.map((tag) => (
                                <span key={tag} className="px-4 py-2 rounded-xl bg-primary-50 text-primary-700 font-medium text-sm">{tag}</span>
                            ))}
                        </div>
                    </div>

                    {/* Reviews section */}
                    <div className="bg-white rounded-3xl shadow-card p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">⭐ Reviews ({reviews.length})</h2>
                            {user && <button onClick={() => setReviewModal(true)} className="btn-secondary text-sm">Leave a Review</button>}
                        </div>

                        {/* Avg rating bar */}
                        <div className="flex items-center gap-4 p-4 bg-primary-50 rounded-2xl mb-6">
                            <div className="text-5xl font-black text-primary-700">{tutor.rating}</div>
                            <div>
                                <div className="flex gap-1 text-amber-400 text-xl">{"★".repeat(Math.round(tutor.rating))}</div>
                                <p className="text-sm text-gray-500 mt-1">Based on {tutor.reviews} reviews</p>
                            </div>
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
                                            <div className="flex text-amber-400 text-sm">{"★".repeat(r.rating)}</div>
                                            <span className="text-xs text-gray-400">{r.date}</span>
                                        </div>
                                        <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Review Modal */}
            <Modal isOpen={reviewModal} onClose={() => setReviewModal(false)} title="Leave a Review">
                <div className="space-y-4">
                    <div>
                        <label className="label">Your rating</label>
                        <div className="flex gap-2 mt-2">
                            {[1, 2, 3, 4, 5].map((n) => (
                                <button key={n} type="button" onClick={() => setNewReview((r) => ({ ...r, rating: n }))}
                                    className={`text-2xl transition-all ${n <= newReview.rating ? "scale-110 text-amber-400" : "text-gray-300 hover:text-amber-300"}`}>★</button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="label">Your experience</label>
                        <textarea rows={4} value={newReview.comment} onChange={(e) => setNewReview((r) => ({ ...r, comment: e.target.value }))}
                            className="input-field resize-none" placeholder="How was your session?" />
                    </div>
                    <button onClick={handleSubmitReview} className="btn-primary w-full">Submit Review</button>
                </div>
            </Modal>
        </div>
    );
};

export default TutorDetail;
