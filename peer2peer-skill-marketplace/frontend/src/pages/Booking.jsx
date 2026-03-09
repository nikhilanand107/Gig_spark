import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import sessionService from "../services/sessionService";
import { AvatarPlaceholder, StarRating } from "../components/TutorCard";
import toast from "react-hot-toast";

const TIMES = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

const Booking = () => {
    const { tutorId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [tutor, setTutor] = useState(null);
    const [selected, setSelected] = useState({ date: "", time: "", topic: "", duration: "60", notes: "" });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        sessionService.getTutorById(tutorId).then((data) => {
            if (data && data.tutor) {
                setTutor(data.tutor);
            } else {
                toast.error("Tutor not found. Please select a tutor from the list.");
                navigate("/tutors");
            }
        });
    }, [tutorId, navigate]);

    const totalCost = tutor ? ((tutor.hourlyRate * parseInt(selected.duration)) / 60).toFixed(2) : 0;

    const handleBook = async (e) => {
        e.preventDefault();
        if (!selected.date || !selected.time || !selected.topic) { toast.error("Please fill all required fields."); return; }
        setLoading(true);
        const result = await sessionService.bookSession({ tutorId, ...selected, total: totalCost });
        setLoading(false);
        toast.success("Session booked! Proceeding to payment.");
        navigate(`/payment/${result.id}`);
    };

    if (!tutor) return (
        <div className="page-container py-20 flex items-center justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
        </div>
    );

    // Generate next 14 days
    const dates = Array.from({ length: 14 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() + i + 1);
        return { value: d.toISOString().split("T")[0], label: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) };
    });

    return (
        <div className="page-container py-12 animate-fade-in">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-black text-gray-900 mb-8">Book a Session</h1>
                <div className="grid md:grid-cols-3 gap-8">
                    {/* Form (2/3) */}
                    <form onSubmit={handleBook} className="md:col-span-2 space-y-6">
                        {/* Date picker */}
                        <div className="card p-5">
                            <h3 className="font-bold text-gray-900 mb-4">📅 Choose a Date</h3>
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                {dates.slice(0, 8).map(({ value, label }) => (
                                    <button key={value} type="button" onClick={() => setSelected((s) => ({ ...s, date: value }))}
                                        className={`p-2 rounded-xl text-xs text-center transition-all border-2 ${selected.date === value ? "border-primary-400 bg-primary-50 text-primary-700 font-semibold" : "border-gray-100 hover:border-primary-200 text-gray-600"}`}>
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Time picker */}
                        <div className="card p-5">
                            <h3 className="font-bold text-gray-900 mb-4">🕐 Choose a Time</h3>
                            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                                {TIMES.map((t) => (
                                    <button key={t} type="button" onClick={() => setSelected((s) => ({ ...s, time: t }))}
                                        className={`py-2 rounded-xl text-sm transition-all border-2 ${selected.time === t ? "border-primary-400 bg-primary-50 text-primary-700 font-semibold" : "border-gray-100 hover:border-primary-200 text-gray-600"}`}>
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Session details */}
                        <div className="card p-5 space-y-4">
                            <h3 className="font-bold text-gray-900">📋 Session Details</h3>
                            <div>
                                <label className="label">Topic / Goal <span className="text-red-400">*</span></label>
                                <input name="topic" value={selected.topic} onChange={(e) => setSelected((s) => ({ ...s, topic: e.target.value }))}
                                    className="input-field" placeholder="e.g. Learn React hooks and state management" />
                            </div>
                            <div>
                                <label className="label">Duration</label>
                                <select value={selected.duration} onChange={(e) => setSelected((s) => ({ ...s, duration: e.target.value }))} className="input-field">
                                    {[["30", "30 min"], ["60", "1 hour"], ["90", "1.5 hrs"], ["120", "2 hrs"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="label">Additional notes</label>
                                <textarea value={selected.notes} onChange={(e) => setSelected((s) => ({ ...s, notes: e.target.value }))}
                                    rows={3} className="input-field resize-none" placeholder="Anything the tutor should know..." />
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-base">
                            {loading ? "Booking..." : `Confirm & Pay $${totalCost} →`}
                        </button>
                    </form>

                    {/* Tutor summary (1/3) */}
                    <aside className="space-y-4">
                        <div className="card p-5">
                            <h3 className="font-bold text-gray-900 mb-4">Your Tutor</h3>
                            <div className="flex items-center gap-3 mb-4">
                                <AvatarPlaceholder name={tutor.name} size="md" />
                                <div>
                                    <p className="font-bold text-gray-900">{tutor.name}</p>
                                    <p className="text-sm text-primary-600">{tutor.skill}</p>
                                    <div className="flex items-center gap-1 mt-1">
                                        <StarRating rating={tutor.rating} />
                                        <span className="text-xs text-gray-500">{tutor.rating} ({tutor.reviews})</span>
                                    </div>
                                </div>
                            </div>
                            <div className="pt-4 border-t border-gray-100 space-y-2">
                                <div className="flex justify-between text-sm"><span className="text-gray-500">Rate</span><span className="font-semibold">${tutor.hourlyRate}/hr</span></div>
                                <div className="flex justify-between text-sm"><span className="text-gray-500">Duration</span><span className="font-semibold">{selected.duration} min</span></div>
                                <div className="flex justify-between font-bold text-base border-t border-gray-100 pt-2 mt-2">
                                    <span>Total</span><span className="text-primary-600">${totalCost}</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-primary-50 rounded-2xl p-4 text-sm text-primary-700">
                            <p className="font-semibold mb-1">✅ Free cancellation</p>
                            <p className="text-primary-600">Cancel up to 24 hours before your session for a full refund.</p>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default Booking;
