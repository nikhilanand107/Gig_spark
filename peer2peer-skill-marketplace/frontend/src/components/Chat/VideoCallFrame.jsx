import React, { useEffect, useRef, useState } from "react";
import agoraService from "../../services/agoraService";
import sessionService from "../../services/sessionService";
import { toast } from "react-hot-toast";

const VideoCallFrame = ({ channelName, onClose, isTutor, sessionId }) => {
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const [joined, setJoined] = useState(false);
    const [remoteUser, setRemoteUser] = useState(null);
    const [muted, setMuted] = useState(false);
    const [videoOff, setVideoOff] = useState(false);

    const joinedRef = useRef(false);
    const initRef = useRef(false);

    useEffect(() => {
        if (initRef.current) return;
        initRef.current = true;

        let isMounted = true;

        const init = async () => {
            console.log("Initializing Agora call for channel:", channelName);
            try {
                const { localVideoTrack } = await agoraService.join(channelName);

                if (!isMounted) {
                    console.log("Component unmounted during join, leaving immediately");
                    await agoraService.leave();
                    initRef.current = false;
                    return;
                }

                joinedRef.current = true;
                console.log("Joined Agora channel successfully");

                if (localVideoRef.current) {
                    localVideoTrack.play(localVideoRef.current);
                }
                setJoined(true);

                agoraService.onUserPublished(async (user, mediaType) => {
                    if (!isMounted) return;

                    console.log("Remote user published:", user.uid, mediaType);
                    await agoraService.subscribe(user, mediaType);

                    if (mediaType === "video") {
                        setRemoteUser(user);
                        setTimeout(() => {
                            if (isMounted && remoteVideoRef.current) {
                                user.videoTrack.play(remoteVideoRef.current);
                                console.log("Playing remote video for user:", user.uid);
                            }
                        }, 100);
                    }
                    if (mediaType === "audio") {
                        user.audioTrack.play();
                    }
                });

                agoraService.onUserUnpublished((user) => {
                    console.log("Remote user unpublished:", user.uid);
                    if (isMounted && user.uid === remoteUser?.uid) {
                        setRemoteUser(null);
                    }
                });
            } catch (err) {
                if (isMounted) {
                    console.error("Agora initialization error:", err);
                    const errorMsg = err?.message || err?.code || "Unknown error";
                    toast.error(`Could not start video call: ${errorMsg}`);
                    onClose();
                }
                initRef.current = false;
            }
        };

        init();

        return () => {
            isMounted = false;
            const cleanup = async () => {
                if (joinedRef.current) {
                    console.log("Cleaning up Agora session...");
                    await agoraService.leave();
                    joinedRef.current = false;
                }
                initRef.current = false;
            };
            cleanup();
        };
    }, [channelName, onClose]);

    const handleToggleAudio = () => {
        if (agoraService.localAudioTrack) {
            agoraService.localAudioTrack.setEnabled(muted);
            setMuted(!muted);
        }
    };

    const handleToggleVideo = () => {
        if (agoraService.localVideoTrack) {
            agoraService.localVideoTrack.setEnabled(videoOff);
            setVideoOff(!videoOff);
        }
    };

    const handleCompleteSession = async () => {
        try {
            await sessionService.requestSessionCompletion(sessionId);
            toast.success("Completion request sent to learner");
        } catch (err) {
            toast.error("Failed to send completion request");
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-4">
            <div className="relative w-full max-w-5xl aspect-video bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-800">
                {/* Remote Video (Main) */}
                <div ref={remoteVideoRef} className="w-full h-full">
                    {!remoteUser && (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 gap-4">
                            <div className="w-16 h-16 rounded-full bg-gray-800 animate-pulse flex items-center justify-center">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                            </div>
                            <p className="font-medium">Waiting for participant...</p>
                        </div>
                    )}
                </div>

                {/* Local Video (PiP) */}
                <div className="absolute top-6 right-6 w-48 aspect-video bg-black rounded-2xl overflow-hidden border-2 border-primary-500 shadow-lg ring-4 ring-black/20">
                    <div ref={localVideoRef} className="w-full h-full scale-x-[-1]" />
                    {videoOff && (
                        <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.82V15.18a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                        </div>
                    )}
                </div>

                {/* Controls Overlay */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 px-8 py-4 bg-gray-900/60 backdrop-blur-xl rounded-full border border-white/5">
                    <button
                        onClick={handleToggleAudio}
                        className={`p-4 rounded-full transition-all ${muted ? "bg-red-500 text-white" : "bg-white/10 text-white hover:bg-white/20"}`}
                    >
                        {muted ? (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                        ) : (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                        )}
                    </button>

                    <button
                        onClick={handleToggleVideo}
                        className={`p-4 rounded-full transition-all ${videoOff ? "bg-red-500 text-white" : "bg-white/10 text-white hover:bg-white/20"}`}
                    >
                        {videoOff ? (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.82V15.18a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" /></svg>
                        ) : (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.82V15.18a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                        )}
                    </button>

                    <div className="w-px h-8 bg-white/10 mx-2" />

                    {isTutor && (
                        <button
                            onClick={handleCompleteSession}
                            className="px-6 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full font-bold transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            Complete Session
                        </button>
                    )}

                    <button
                        onClick={onClose}
                        className="p-4 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all shadow-lg shadow-red-500/20"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
            </div>
            <p className="mt-6 text-gray-500 text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Agora Secure End-to-End Encryption Active
            </p>
        </div>
    );
};

export default VideoCallFrame;
