import React from "react";

const MessageBubble = ({ message, isMe, senderName }) => {
    return (
        <div className={`flex items-end gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
            {!isMe && (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                    {senderName?.slice(0, 1).toUpperCase()}
                </div>
            )}
            <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isMe ? "bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-br-sm" : "bg-gray-100 text-gray-800 rounded-bl-sm"
                }`}>
                <p>{message.text}</p>
                <p className={`text-[10px] mt-1 ${isMe ? "text-primary-200 text-right" : "text-gray-400"}`}>{message.time}</p>
            </div>
        </div>
    );
};

export default MessageBubble;
