import React from "react";
import ChatWindow from "../components/Chat/ChatWindow";

const ChatPage = () => (
    <div className="page-container py-8 animate-fade-in">
        <div className="mb-6">
            <h1 className="text-3xl font-black text-gray-900 mb-1">Messages</h1>
            <p className="text-gray-500">Stay connected with your tutors</p>
        </div>
        <ChatWindow />
    </div>
);

export default ChatPage;
