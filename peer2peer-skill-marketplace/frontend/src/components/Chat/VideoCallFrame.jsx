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
    const [renderError, setRenderError] = useState(null);
    const [publishStatus, setPublishStatus] = useState("idle"); // idle, joining, publishing, published, error
    const [remoteCount, setRemoteCount] = useState(0);
    const isBrave = navigator.brave !== undefined;

    const joinedRef = useRef(false);
    const initRef = useRef(false);

    useEffect(() => {
        if (initRef.current) return;
        initRef.current = true;

        let isMounted = true;

        const init = async () => {
            console.log("Initializing Agora call for channel:", channelName);
            setPublishStatus("joining");
            try {
                const { localVideoTrack } = await agoraService.join(channelName);
                if (!isMounted) return;

                setPublishStatus("published");

                joinedRef.current = true;
                console.log("Joined Agora channel successfully");

                // Robust rendering logic
                const playLocalVideo = () => {
                    if (localVideoRef.current && localVideoTrack) {
                        console.log("Playing local video track in ref component");
                        try {
                            localVideoTrack.play(localVideoRef.current);
                            setRenderError(null);
                        } catch (renderErr) {
                            console.error("Local video render error:", renderErr);
                            setRenderError(renderErr.message || "Render failed");
                        }
                    } else {
                        console.warn("localVideoRef not available yet, retrying in 500ms");
                        setTimeout(playLocalVideo, 500);
                    }
                };

                playLocalVideo();
                setJoined(true);

                // Check for existing users already in channel
                const currentRemoteUsers = agoraService.getRemoteUsers();
                if (currentRemoteUsers.length > 0) {
                    console.log("Found existing remote users:", currentRemoteUsers.length);
                    setRemoteCount(currentRemoteUsers.length);
                    // Handle subscription for users already there
                    currentRemoteUsers.forEach(async (user) => {
                        if (user.hasVideo) {
                            await agoraService.subscribe(user, "video");
                            setRemoteUser(user);
                            setTimeout(() => {
                                if (isMounted && remoteVideoRef.current) {
                                    user.videoTrack.play(remoteVideoRef.current);
                                }
                            }, 100);
                        }
                        if (user.hasAudio) {
                            await agoraService.subscribe(user, "audio");
                            user.audioTrack.play();
                        }
                    });
                }

                agoraService.onUserPublished(async (user, mediaType) => {
                    if (!isMounted) return;

                    try {
                        console.log("Remote user published:", user.uid, mediaType);
                        setRemoteCount(agoraService.getRemoteUsers().length);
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
                    } catch (err) {
                        console.error("Error in onUserPublished:", err);
                    }
                });

                agoraService.onUserUnpublished((user) => {
                    console.log("Remote user unpublished:", user.uid);
                    setRemoteCount(agoraService.getRemoteUsers().length);
                    if (isMounted && user.uid === remoteUser?.uid) {
                        setRemoteUser(null);
                    }
                });
            } catch (err) {
                if (isMounted) {
                    console.error("Agora initialization error:", err);
                    setPublishStatus("error");

                    let errorMsg = err?.message || err?.code || "Unknown error";
                    if (err.name === "NotReadableError" || errorMsg.includes("NotReadableError")) {
                        errorMsg = "Your camera is already in use by another application or browser tab.";
                    } else if (err.name === "PermissionDeniedError" || errorMsg.includes("PermissionDeniedError")) {
                        errorMsg = "Browser blocked camera access. Please check permissions.";
                    }

                    toast.error(`Could not start video call: ${errorMsg}`);
                    setRenderError(errorMsg);
                    // Don't close immediately so they can read the error in PiP
                }
                initRef.current = false;
            }
        };

        init();

        return () => {
            isMounted = false;
            const cleanup = async () => {
                try {
                    if (joinedRef.current) {
                        console.log("Cleaning up Agora session...");
                        await agoraService.leave();
                        joinedRef.current = false;
                    }
                } catch (err) {
                    console.error("Agora cleanup error:", err);
                } finally {
                    initRef.current = false;
                }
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

    const handleRefreshCamera = async () => {
        try {
            console.log("Refreshing camera track via service...");
            const track = await agoraService.refreshVideoTrack();
            if (localVideoRef.current) {
                track.play(localVideoRef.current);
            }
            setVideoOff(false);
            toast.success("Camera refreshed");
        } catch (err) {
            console.error("Refresh camera error:", err);
            toast.error("Could not refresh camera");
        }
    };

    const handleCompleteSession = async () => {
        try {
            console.log("VideoCallFrame: Requesting session completion for:", sessionId);
            await sessionService.requestSessionCompletion(sessionId);
            toast.success("Completion request sent to learner");
        } catch (err) {
            console.error("VideoCallFrame: Failed to complete session:", err);
            const msg = err.response?.data?.message || "Failed to send completion request";
            toast.error(msg);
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
                            <p className="font-medium text-gray-400">Waiting for participant...</p>
                        </div>
                    )}
                </div>

                {/* Connection Status Indicators */}
                <div className="absolute top-6 left-6 flex items-center gap-4 z-20">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 backdrop-blur-md rounded-full border border-white/10">
                        <div className={`w-2 h-2 rounded-full ${publishStatus === "published" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" :
                                publishStatus === "error" ? "bg-red-500" : "bg-yellow-500 animate-pulse"
                            }`} />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                            {publishStatus === "published" ? "Live" : publishStatus}
                        </span>
                    </div>

                    {remoteCount > 0 && (
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/20 backdrop-blur-md rounded-full border border-blue-500/30">
                            <svg className="w-3 h-3 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                            </svg>
                            <span className="text-[10px] font-bold text-blue-200">{remoteCount} participant(s)</span>
                        </div>
                    )}
                </div>

                {/* Brave Specific Warning */}
                {isBrave && publishStatus !== "published" && (
                    <div className="absolute top-20 left-6 max-w-xs bg-orange-500/20 backdrop-blur-md border border-orange-500/50 p-3 rounded-xl z-20">
                        <div className="flex items-start gap-2">
                            <span className="text-orange-500 mt-0.5">⚠️</span>
                            <div>
                                <p className="text-[11px] font-bold text-orange-200 uppercase mb-1">Brave detected</p>
                                <p className="text-[10px] text-orange-100/80 leading-relaxed">
                                    If your video isn't appearing, please **Disable Shields** (Lion icon) for this site.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="absolute top-6 right-6 w-48 aspect-video bg-black rounded-2xl overflow-hidden border-2 border-primary-500 shadow-lg ring-4 ring-black/20">
                    <div ref={localVideoRef} className="w-full h-full scale-x-[-1]" />
                    {(videoOff || renderError) && (
                        <div className="absolute inset-0 bg-gray-800 flex flex-col items-center justify-center p-2 text-center text-xs text-gray-400">
                            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.82V15.18a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            <p>{renderError ? `Error: ${renderError}` : "Camera Off"}</p>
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
                        title={videoOff ? "Turn Video On" : "Turn Video Off"}
                    >
                        {videoOff ? (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.82V15.18a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" /></svg>
                        ) : (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.82V15.18a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                        )}
                    </button>

                    <button
                        onClick={handleRefreshCamera}
                        className="p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all"
                        title="Refresh Camera"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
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
