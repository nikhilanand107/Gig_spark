import React, { useState, useRef } from "react";

const VideoPlayer = ({ src, title, thumbnail }) => {
    const videoRef = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [muted, setMuted] = useState(false);
    const [started, setStarted] = useState(false);

    const togglePlay = () => {
        if (!started) setStarted(true);
        if (videoRef.current) {
            if (playing) { videoRef.current.pause(); } else { videoRef.current.play(); }
            setPlaying(!playing);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            const pct = (videoRef.current.currentTime / videoRef.current.duration) * 100;
            setProgress(isNaN(pct) ? 0 : pct);
        }
    };

    const handleSeek = (e) => {
        if (videoRef.current) {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = (e.clientX - rect.left) / rect.width;
            videoRef.current.currentTime = pct * videoRef.current.duration;
        }
    };

    const handleEnded = () => { setPlaying(false); setProgress(100); };

    // Embed demo YouTube video URL if no src provided
    const isYoutube = src?.includes("youtube") || src?.includes("youtu.be");
    const demoEmbedSrc = "https://www.youtube.com/embed/dQw4w9WgXcQ";

    if (isYoutube || !src) {
        return (
            <div className="rounded-3xl overflow-hidden shadow-card bg-black aspect-video">
                <iframe
                    src={src || demoEmbedSrc}
                    title={title || "Demo Video"}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            </div>
        );
    }

    return (
        <div className="rounded-3xl overflow-hidden shadow-card bg-gray-900 relative group">
            <video
                ref={videoRef}
                src={src}
                poster={thumbnail}
                muted={muted}
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleEnded}
                className="w-full aspect-video object-cover"
            />
            {/* Overlay controls */}
            <div className={`absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-transparent to-transparent transition-opacity duration-300 ${started && playing ? "opacity-0 group-hover:opacity-100" : "opacity-100"}`}>
                {/* Big play button */}
                {!playing && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <button onClick={togglePlay} className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
                            <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        </button>
                    </div>
                )}
                {/* Bottom controls */}
                <div className="p-4 flex flex-col gap-2">
                    <div className="h-1 bg-white/30 rounded-full cursor-pointer" onClick={handleSeek}>
                        <div className="h-full bg-primary-400 rounded-full transition-all" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={togglePlay} className="text-white hover:text-primary-300 transition-colors">
                            {playing ? (
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
                            ) : (
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                            )}
                        </button>
                        <button onClick={() => setMuted(!muted)} className="text-white hover:text-primary-300 transition-colors">
                            {muted ? (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                            ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M12 6v12m4-8.333a7 7 0 010 8.666" /></svg>
                            )}
                        </button>
                        {title && <p className="text-white text-sm font-medium truncate ml-auto">{title}</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VideoPlayer;
