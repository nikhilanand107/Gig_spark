import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import tutorService from "../services/tutorService";
import DashboardSidebar from "../components/Dashboard/DashboardSidebar";
import toast from "react-hot-toast";

const AddSkill = () => {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [skillName, setSkillName] = useState("");
    const [video, setVideo] = useState(null);
    const [videoDetails, setVideoDetails] = useState({ title: "", description: "" });

    const handleAddSkill = async (e) => {
        e.preventDefault();
        if (!skillName.trim()) {
            toast.error("Please enter a skill name");
            return;
        }

        setLoading(true);
        try {
            const currentSkills = user?.skills || [];
            const newSkills = Array.from(new Set([...currentSkills, skillName.trim()]));

            await tutorService.updateProfile({ skills: newSkills });
            updateUser({ ...user, skills: newSkills });

            toast.success("Skill added to your profile!");
            setSkillName("");
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to add skill");
        } finally {
            setLoading(true); // Keep loading state until navigation if needed, or set false
            setLoading(false);
        }
    };

    const handleUploadVideo = async (e) => {
        e.preventDefault();
        if (!video) {
            toast.error("Please select a video file");
            return;
        }
        if (!videoDetails.title.trim()) {
            toast.error("Please enter a video title");
            return;
        }

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("video", video);
            formData.append("title", videoDetails.title);
            formData.append("description", videoDetails.description);
            formData.append("skill", skillName || (user?.skills?.[0] || ""));

            await tutorService.uploadDemoVideo(formData);
            toast.success("Demo video uploaded successfully!");
            setVideo(null);
            setVideoDetails({ title: "", description: "" });
            // Optionally redirect or let them stay to add more
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to upload video");
        } finally {
            setUploading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith("video/")) {
            setVideo(file);
        } else {
            toast.error("Please select a valid video file (MP4, etc.)");
            e.target.value = null;
        }
    };

    return (
        <div className="page-container py-10 animate-fade-in">
            <div className="flex gap-8">
                <DashboardSidebar />

                <main className="flex-1 min-w-0 space-y-8">
                    <div className="text-left mb-6">
                        <h1 className="text-3xl font-black text-gray-900">Manage Skills & Demos</h1>
                        <p className="text-gray-500">Expand your expertise and showcase your teaching style.</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Add Skill Form */}
                        <div className="card">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center text-xl">🎯</div>
                                <h2 className="text-xl font-bold text-gray-900">Add New Skill</h2>
                            </div>
                            <form onSubmit={handleAddSkill} className="space-y-4">
                                <div>
                                    <label className="label">Skill Name</label>
                                    <input
                                        type="text"
                                        value={skillName}
                                        onChange={(e) => setSkillName(e.target.value)}
                                        className="input-field"
                                        placeholder="e.g. Advanced React, Figma Design"
                                        required
                                    />
                                </div>
                                <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                                    {loading ? "Adding..." : "Add to Profile →"}
                                </button>
                            </form>

                            <div className="mt-8">
                                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Your Current Skills</h3>
                                <div className="flex flex-wrap gap-2">
                                    {(user?.skills || []).length === 0 ? (
                                        <p className="text-gray-400 italic text-sm">No skills added yet.</p>
                                    ) : (
                                        user.skills.map((s) => (
                                            <span key={s} className="badge bg-primary-50 text-primary-600 px-3 py-1.5">{s}</span>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Upload Demo Video Form */}
                        <div className="card">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center text-xl">🎬</div>
                                <h2 className="text-xl font-bold text-gray-900">Upload Demo Video</h2>
                            </div>
                            <form onSubmit={handleUploadVideo} className="space-y-4">
                                <div>
                                    <label className="label">Video Title</label>
                                    <input
                                        type="text"
                                        value={videoDetails.title}
                                        onChange={(e) => setVideoDetails({ ...videoDetails, title: e.target.value })}
                                        className="input-field"
                                        placeholder="e.g. Intro to Node.js Microservices"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="label">Description (Optional)</label>
                                    <textarea
                                        value={videoDetails.description}
                                        onChange={(e) => setVideoDetails({ ...videoDetails, description: e.target.value })}
                                        className="input-field resize-none"
                                        rows={2}
                                        placeholder="Briefly explain what this demo covers..."
                                    />
                                </div>
                                <div>
                                    <label className="label">Video File</label>
                                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-100 border-dashed rounded-2xl hover:border-violet-200 transition-colors bg-gray-50/50">
                                        <div className="space-y-1 text-center">
                                            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                            <div className="flex text-sm text-gray-600">
                                                <label className="relative cursor-pointer bg-white rounded-md font-medium text-violet-600 hover:text-violet-500 focus-within:outline-none">
                                                    <span>{video ? video.name : "Upload a file"}</span>
                                                    <input type="file" className="sr-only" accept="video/*" onChange={handleFileChange} />
                                                </label>
                                            </div>
                                            <p className="text-xs text-gray-400">MP4, WebM up to 50MB</p>
                                        </div>
                                    </div>
                                </div>
                                <button type="submit" disabled={uploading} className="btn-secondary w-full py-3 flex items-center justify-center gap-2">
                                    {uploading ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            Uploading to Cloudinary...
                                        </>
                                    ) : (
                                        "Upload Video →"
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AddSkill;
