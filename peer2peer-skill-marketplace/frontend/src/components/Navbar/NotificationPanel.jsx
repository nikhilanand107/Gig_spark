import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import notificationService from "../../services/notificationService";
import sessionService from "../../services/sessionService";
import RatingModal from "../Chat/RatingModal";
import toast from "react-hot-toast";

const NotificationPanel = ({ user }) => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [ratingData, setRatingData] = useState(null); // { tutorId, sessionId }
    const dropdownRef = useRef(null);

    const fetchNotifications = async () => {
        try {
            const data = await notificationService.getNotifications();
            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
        }
    };

    useEffect(() => {
        if (user) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
            return () => clearInterval(interval);
        }
    }, [user]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleAction = async (notification, status) => {
        if (!notification.session) return;
        setLoading(true);
        try {
            if (status === "completed") {
                await sessionService.confirmSessionCompletion(notification.session._id);
                toast.success("Session completed! Please share your feedback.");
                setRatingData({
                    tutorId: notification.sender._id || notification.session.tutor,
                    sessionId: notification.session._id
                });
            } else {
                await sessionService.updateSessionStatus(notification.session._id, status);
                toast.success(`Session ${status === "confirmed" ? "accepted" : "rejected"} successfully!`);
            }
            await notificationService.markRead(notification._id);
            fetchNotifications();
        } catch (err) {
            toast.error(err.response?.data?.message || "Action failed");
        } finally {
            setLoading(false);
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationService.markAllRead();
            fetchNotifications();
        } catch (err) {
            console.error("Failed to mark all as read:", err);
        }
    };

    // Helper to format date
    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors"
                aria-label="Notifications"
            >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-card-hover border border-gray-100 overflow-hidden z-50 animate-slide-up">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                        <h3 className="font-bold text-gray-900 text-sm">Notifications</h3>
                        {unreadCount > 0 && (
                            <button onClick={markAllAsRead} className="text-[10px] text-primary-600 font-semibold hover:underline">
                                Mark all as read
                            </button>
                        )}
                    </div>

                    <div className="max-h-[400px] overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="px-4 py-10 text-center">
                                <p className="text-gray-400 text-sm italic">No notifications yet</p>
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <div key={n._id} className={`p-4 border-b border-gray-50 last:border-0 transition-colors ${n.isRead ? "bg-white" : "bg-primary-50/30"}`}>
                                    <div className="flex gap-3">
                                        <div className="flex-shrink-0">
                                            {n.type === "booking_request" ? "📅" :
                                                n.type === "booking_accepted" ? "✅" :
                                                    n.type === "booking_rejected" ? "❌" :
                                                        n.type === "session_completion_request" ? "🏁" : "✨"}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-xs leading-relaxed ${n.isRead ? "text-gray-600" : "text-gray-900 font-semibold"}`}>
                                                {n.message}
                                            </p>
                                            <p className="text-[10px] text-gray-400 mt-1">{formatDate(n.createdAt)}</p>

                                            {/* Action buttons for Tutor if it's a request */}
                                            {n.type === "booking_request" && n.session && n.session.status === "pending" && user.role === "tutor" && (
                                                <div className="flex gap-2 mt-3">
                                                    <button
                                                        disabled={loading}
                                                        onClick={() => handleAction(n, "confirmed")}
                                                        className="px-3 py-1.5 bg-primary-600 text-white text-[10px] font-bold rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
                                                    >
                                                        Accept
                                                    </button>
                                                    <button
                                                        disabled={loading}
                                                        onClick={() => handleAction(n, "cancelled")}
                                                        className="px-3 py-1.5 bg-white border border-gray-200 text-gray-600 text-[10px] font-bold rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}

                                            {n.type === "session_completion_request" && n.session && n.session.status === "confirmed" && user.role === "learner" && (
                                                <div className="flex gap-2 mt-3">
                                                    <button
                                                        disabled={loading}
                                                        onClick={() => handleAction(n, "completed")}
                                                        className="px-6 py-2 bg-emerald-600 text-white text-[10px] font-bold rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 shadow-sm"
                                                    >
                                                        Confirm & End Session
                                                    </button>
                                                </div>
                                            )}

                                            {(n.type === "booking_request" || n.type === "session_completion_request") && n.session && (n.session.status === "completed" || n.session.status === "cancelled" || (n.session.status === "confirmed" && n.type === "booking_request")) && n.session.status !== "pending" && (
                                                <p className="text-[10px] italic text-gray-400 mt-2 capitalize">
                                                    Action taken: {n.session.status}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block w-full py-3 text-center text-xs font-semibold text-gray-500 hover:bg-gray-50 border-t border-gray-100 transition-colors">
                        View Dashboard
                    </Link>
                </div>
            )}

            {ratingData && (
                <RatingModal
                    tutorId={ratingData.tutorId}
                    sessionId={ratingData.sessionId}
                    onClose={() => setRatingData(null)}
                />
            )}
        </div>
    );
};

export default NotificationPanel;
