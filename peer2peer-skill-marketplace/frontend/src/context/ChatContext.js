import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE });
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("gs_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
    const [conversations, setConversations] = useState([]);
    const [activeConvId, setActiveConvId] = useState(null);
    const [messagesMap, setMessagesMap] = useState({}); // convId → messages[]
    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem("gs_token");

    // ── Load conversations on mount (and when auth changes) ──────────────────
    const fetchConversations = useCallback(() => {
        if (!token) {
            setConversations([]);
            return;
        }
        api.get("/chat")
            .then(({ data }) => {
                const convs = (data.data || []).map((c) => ({
                    ...c,
                    lastTime: c.lastTime ? new Date(c.lastTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
                }));
                // Only update if data changed (naive check by length or lastMessage) 
                // In real app, might want deep compare, but this is better than nothing
                setConversations(convs);
            })
            .catch(() => setConversations([]));
    }, [token]);

    useEffect(() => {
        setLoading(true);
        fetchConversations();
        setLoading(false);

        const interval = setInterval(fetchConversations, 10000); // 10s poll
        return () => clearInterval(interval);
    }, [fetchConversations]);

    // ── Load messages when active conversation changes ────────────────────────
    useEffect(() => {
        if (!activeConvId || messagesMap[activeConvId]) return;
        api.get(`/chat/${activeConvId}/messages`)
            .then(({ data }) => {
                const msgs = (data.data || []).map((m) => ({
                    id: m._id,
                    senderId: m.sender?._id,
                    senderName: m.sender?.name,
                    text: m.text,
                    time: new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                    read: m.read,
                }));
                setMessagesMap((prev) => ({ ...prev, [activeConvId]: msgs }));
                // Mark as read — reset unread on the conversation in local state
                setConversations((prev) =>
                    prev.map((c) => (c.id === activeConvId ? { ...c, unread: 0 } : c))
                );
            })
            .catch(() => { });
    }, [activeConvId, messagesMap]);

    const activeConversation = activeConvId
        ? {
            ...conversations.find((c) => c.id === activeConvId),
            messages: messagesMap[activeConvId] || [],
        }
        : null;

    // ── Send a message ────────────────────────────────────────────────────────
    const sendMessage = useCallback(async (convId, text) => {
        if (!text.trim()) return;
        try {
            const { data } = await api.post(`/chat/${convId}/messages`, { text });
            const m = data.data;
            const newMsg = {
                id: m._id,
                senderId: m.sender?._id,
                senderName: m.sender?.name,
                text: m.text,
                time: new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                read: false,
            };
            setMessagesMap((prev) => ({
                ...prev,
                [convId]: [...(prev[convId] || []), newMsg],
            }));
            setConversations((prev) =>
                prev.map((c) =>
                    c.id === convId
                        ? { ...c, lastMessage: text.trim(), lastTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }
                        : c
                )
            );
        } catch (err) {
            console.error("sendMessage error:", err);
        }
    }, []);

    // ── Get or create a conversation (from tutor profile "Send Message") ─────
    const getOrCreateConversation = useCallback(async (participantId) => {
        try {
            const { data } = await api.post("/chat/conversations", { participantId });
            const conv = data.data;
            setConversations((prev) => {
                const exists = prev.find((c) => c.id === conv.id);
                if (exists) return prev;
                return [{
                    ...conv,
                    lastTime: conv.lastTime ? new Date(conv.lastTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
                }, ...prev];
            });
            setActiveConvId(conv.id);
            return conv;
        } catch (err) {
            console.error("getOrCreateConversation error:", err);
            return null;
        }
    }, []);

    // ── Mark read (local only — API marks read when messages are fetched) ────
    const markRead = useCallback((convId) => {
        setConversations((prev) =>
            prev.map((c) => (c.id === convId ? { ...c, unread: 0 } : c))
        );
    }, []);

    return (
        <ChatContext.Provider
            value={{
                conversations,
                activeConvId,
                setActiveConvId,
                activeConversation,
                sendMessage,
                markRead,
                getOrCreateConversation,
                loading,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const ctx = useContext(ChatContext);
    if (!ctx) throw new Error("useChat must be inside ChatProvider");
    return ctx;
};

export default ChatContext;
