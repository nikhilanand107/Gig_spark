import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import notificationService from "../../services/notificationService";
import sessionService from "../../services/sessionService";
import Modal from "../Modal";
import RatingModal from "./RatingModal";
import toast from "react-hot-toast";

const SessionCompletionPopup = () => {
    const { user } = useAuth();
    const [pendingRequest, setPendingRequest] = useState(null);
    const [loading, setLoading] = useState(false);
    const [ratingData, setRatingData] = useState(null);

    useEffect(() => {
        if (!user || user.role !== "learner") return;

        const checkCompletionRequests = async () => {
            try {
                const { notifications } = await notificationService.getNotifications();
                const request = notifications.find(
                    (n) => n.type === "session_completion_request" && !n.isRead && n.session?.status === "confirmed"
                );
                if (request) {
                    setPendingRequest(request);
                }
            } catch (err) {
                console.error("Popup: Failed to fetch notifications", err);
            }
        };

        checkCompletionRequests();
        const interval = setInterval(checkCompletionRequests, 10000); // Check every 10s for more "pop-up" feel
        return () => clearInterval(interval);
    }, [user]);

    const handleConfirm = async () => {
        if (!pendingRequest?.session?._id) return;
        setLoading(true);
        try {
            await sessionService.confirmSessionCompletion(pendingRequest.session._id);
            await notificationService.markRead(pendingRequest._id);
            toast.success("Session completed! Thank you.");
            
            setRatingData({
                tutorId: pendingRequest.sender?._id || pendingRequest.session.tutor,
                sessionId: pendingRequest.session._id
            });
            setPendingRequest(null);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to confirm completion");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setPendingRequest(null);
    };

    if (!pendingRequest) {
        return (
            <>
                {ratingData && (
                    <RatingModal
                        tutorId={ratingData.tutorId}
                        sessionId={ratingData.sessionId}
                        onClose={() => setRatingData(null)}
                    />
                )}
            </>
        );
    }

    return (
        <>
            <Modal
                isOpen={!!pendingRequest}
                onClose={handleClose}
                title="🏁 Session Completion Request"
            >
                <div className="space-y-4">
                    <p className="text-gray-600 text-sm leading-relaxed">
                        Your tutor has requested to mark the session as complete. 
                        By confirming, you agree that the session has ended successfully.
                    </p>
                    <div className="p-4 bg-primary-50 rounded-2xl border border-primary-100">
                        <p className="text-xs font-medium text-primary-700">
                            Message: "{pendingRequest.message || "Tutor has finished the session."}"
                        </p>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button
                            disabled={loading}
                            onClick={handleConfirm}
                            className="btn-primary flex-1 py-3"
                        >
                            {loading ? "Confirming..." : "✅ Confirm & End Session"}
                        </button>
                        <button
                            disabled={loading}
                            onClick={handleClose}
                            className="btn-ghost flex-1 py-3"
                        >
                            Dismiss
                        </button>
                    </div>
                </div>
            </Modal>
            
            {ratingData && (
                <RatingModal
                    tutorId={ratingData.tutorId}
                    sessionId={ratingData.sessionId}
                    onClose={() => setRatingData(null)}
                />
            )}
        </>
    );
};

export default SessionCompletionPopup;
