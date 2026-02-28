import React, { createContext, useContext, useState, useCallback } from "react";

const ChatContext = createContext(null);

// Demo messages for UI
const DEMO_MESSAGES = [
    { id: 1, senderId: "tutor1", text: "Hi! I'm ready to help you with your React questions.", time: "10:00 AM", read: true },
    { id: 2, senderId: "me", text: "Great! Can we schedule a session for tomorrow?", time: "10:02 AM", read: true },
    { id: 3, senderId: "tutor1", text: "Absolutely! How about 3 PM?", time: "10:03 AM", read: false },
];

const DEMO_CONVERSATIONS = [
    {
        id: "conv1",
        participant: { id: "tutor1", name: "Sarah Chen", avatar: null, skill: "React & Node.js", online: true },
        lastMessage: "Absolutely! How about 3 PM?",
        lastTime: "10:03 AM",
        unread: 1,
        messages: DEMO_MESSAGES,
    },
    {
        id: "conv2",
        participant: { id: "tutor2", name: "Alex Kumar", avatar: null, skill: "Python & ML", online: false },
        lastMessage: "Your assignment feedback is ready.",
        lastTime: "Yesterday",
        unread: 0,
        messages: [
            { id: 1, senderId: "tutor2", text: "Your assignment feedback is ready.", time: "Yesterday", read: true },
        ],
    },
    {
        id: "conv3",
        participant: { id: "tutor3", name: "Maria López", avatar: null, skill: "UI/UX Design", online: true },
        lastMessage: "See you at the session!",
        lastTime: "Mon",
        unread: 0,
        messages: [
            { id: 1, senderId: "me", text: "Looking forward to our design session.", time: "Mon", read: true },
            { id: 2, senderId: "tutor3", text: "See you at the session!", time: "Mon", read: true },
        ],
    },
];

export const ChatProvider = ({ children }) => {
    const [conversations, setConversations] = useState(DEMO_CONVERSATIONS);
    const [activeConvId, setActiveConvId] = useState(null);

    const activeConversation = conversations.find((c) => c.id === activeConvId) || null;

    const sendMessage = useCallback((convId, text) => {
        if (!text.trim()) return;
        const newMsg = {
            id: Date.now(),
            senderId: "me",
            text: text.trim(),
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            read: false,
        };
        setConversations((prev) =>
            prev.map((c) =>
                c.id === convId
                    ? { ...c, messages: [...c.messages, newMsg], lastMessage: text.trim(), lastTime: "Just now" }
                    : c
            )
        );
    }, []);

    const markRead = useCallback((convId) => {
        setConversations((prev) =>
            prev.map((c) => (c.id === convId ? { ...c, unread: 0 } : c))
        );
    }, []);

    return (
        <ChatContext.Provider value={{ conversations, activeConvId, setActiveConvId, activeConversation, sendMessage, markRead }}>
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
