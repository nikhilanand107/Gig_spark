import React, { useState, useRef, useEffect, useCallback } from "react";
import { useChat } from "../../context/ChatContext";
import { useAuth } from "../../context/AuthContext";
import MessageBubble from "./MessageBubble";
import VideoCallFrame from "./VideoCallFrame";
import sessionService from "../../services/sessionService";

const AvatarMini = ({ name }) => {
    const initials = name ? name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "?";
    const colors = ["from-primary-400 to-primary-600", "from-accent-400 to-accent-600", "from-violet-400 to-violet-600", "from-teal-400 to-teal-600"];
    const colorIdx = name ? name.charCodeAt(0) % colors.length : 0;
    return (
        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${colors[colorIdx]} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
            {initials}
        </div>
    );
};

const ChatWindow = () => {
    const { conversations, activeConvId, setActiveConvId, activeConversation, sendMessage, markRead } = useChat();
    const { user } = useAuth();
    const [input, setInput] = useState("");
    const [showVideoCall, setShowVideoCall] = useState(false);
    const [activeSession, setActiveSession] = useState(null);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [activeConversation?.messages]);

    useEffect(() => {
        if (activeConvId) markRead(activeConvId);
    }, [activeConvId, markRead]);

    const handleCloseVideoCall = useCallback(() => {
        setShowVideoCall(false);
    }, []);

    // Fetch confirmed session between participants
    useEffect(() => {
        const fetchActiveSession = async () => {
            if (!activeConversation || !activeConversation.participant) return;
            const targetId = String(activeConversation.participant.id);

            // If we already have the correct session, don't re-fetch
            if (activeSession) {
                const lId = activeSession.learner?._id ? String(activeSession.learner._id) : String(activeSession.learner);
                const tId = activeSession.tutor?._id ? String(activeSession.tutor._id) : String(activeSession.tutor);
                if (lId === targetId || tId === targetId) return;
            }

            console.log("ChatWindow: Looking for session with:", targetId);
            try {
                const sessions = await sessionService.getUserSessions();
                const found = sessions.find(s => {
                    const lId = s.learner?._id ? String(s.learner._id) : String(s.learner);
                    const tId = s.tutor?._id ? String(s.tutor._id) : String(s.tutor);
                    const matches = (lId === targetId || tId === targetId);
                    return matches && (s.status === "confirmed" || s.status === "completed" || s.paymentStatus === "paid");
                });

                console.log("ChatWindow: Active session status:", found ? found.status : "None");
                setActiveSession(found || null);
            } catch (err) {
                console.error("ChatWindow: Error fetching sessions:", err);
                setActiveSession(null);
            }
        };

        fetchActiveSession();
    }, [activeConversation?.participant?.id]); // Only re-run if the participant changes

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim() || !activeConvId) return;
        sendMessage(activeConvId, input);
        setInput("");
    };

    return (
        <div className="flex h-[calc(100vh-180px)] min-h-[500px] rounded-3xl overflow-hidden shadow-card bg-white border border-gray-100">
            {/* ... Sidebar remains same ... */}
            <div className="w-72 flex-shrink-0 border-r border-gray-100 flex flex-col">
                <div className="p-4 border-b border-gray-100">
                    <h2 className="font-bold text-gray-900">Messages</h2>
                    <p className="text-xs text-gray-400 mt-0.5">{conversations.length} conversations</p>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {conversations.map((conv) => (
                        <button
                            key={conv.id}
                            onClick={() => setActiveConvId(conv.id)}
                            className={`w-full flex items-center gap-3 p-4 hover:bg-gray-50 text-left transition-colors ${activeConvId === conv.id ? "bg-primary-50 border-r-2 border-primary-500" : ""}`}
                        >
                            <div className="relative">
                                <AvatarMini name={conv.participant.name} />
                                {conv.participant.online && <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white" />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-sm text-gray-900 truncate">{String(conv.participant.name || "")}</span>
                                    <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                                        {(() => {
                                            try {
                                                if (!conv.lastTime) return "";
                                                if (typeof conv.lastTime === 'object' || String(conv.lastTime).includes(':')) {
                                                    return String(conv.lastTime);
                                                }
                                                return new Date(conv.lastTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                                            } catch (e) {
                                                return "";
                                            }
                                        })()}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500 truncate mt-0.5">{conv.lastMessage}</p>
                            </div>
                            {conv.unread > 0 && (
                                <span className="w-5 h-5 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">{String(conv.unread)}</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Chat area */}
            {activeConversation ? (
                <div className="flex-1 flex flex-col min-w-0 relative">
                    {/* Header */}
                    <div className="flex items-center gap-3 p-4 border-b border-gray-100">
                        <AvatarMini name={activeConversation.participant.name} />
                        <div>
                            <p className="font-bold text-gray-900 text-sm">{String(activeConversation.participant.name || "")}</p>
                            <p className="text-xs text-gray-400">{String(activeConversation.participant.skill || "")}</p>
                        </div>
                        <div className="ml-auto flex gap-2">
                            {activeSession &&
                                activeSession.status !== "completed" &&
                                (activeSession.status === "confirmed" || activeSession.paymentStatus === "paid") && (
                                    <button
                                        onClick={() => {
                                            console.log("Starting call on channel:", activeSession._id);
                                            setShowVideoCall(true);
                                        }}
                                        className="px-4 py-2 bg-primary-50 text-primary-600 rounded-xl font-semibold text-xs flex items-center gap-2 hover:bg-primary-100 transition-colors"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.82V15.18a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                        Start Call
                                    </button>
                                )}
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        {activeConversation.messages.map((msg) => (
                            <MessageBubble key={msg.id} message={msg} isMe={msg.senderId === user?._id} senderName={activeConversation.participant.name} />
                        ))}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <form onSubmit={handleSend} className="p-4 border-t border-gray-100 flex gap-3">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type a message..."
                            className="input-field flex-1"
                        />
                        <button type="submit" className="btn-primary px-4 py-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </button>
                    </form>

                    {/* Video Call Overlay */}
                    {showVideoCall && activeSession?._id && (
                        <VideoCallFrame
                            channelName={String(activeSession._id)}
                            sessionId={String(activeSession._id)}
                            isTutor={user?.role === "tutor"}
                            onClose={handleCloseVideoCall}
                        />
                    )}
                </div>
            ) : (
                <div className="flex-1 flex items-center justify-center flex-col gap-4 text-gray-400">
                    <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center">
                        <svg className="w-8 h-8 text-primary-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <p className="font-medium text-gray-500">Select a conversation</p>
                </div>
            )}
        </div>
    );
};

export default ChatWindow;
