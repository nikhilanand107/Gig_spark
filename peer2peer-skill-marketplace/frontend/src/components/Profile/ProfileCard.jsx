import React from "react";
import { StarRating } from "../TutorCard";
import { AvatarPlaceholder } from "../TutorCard";

const ProfileCard = ({ tutor, reviews = [] }) => {
    if (!tutor) return null;
    const { name, skill, rating, reviews: reviewCount, hourlyRate, sessions, bio, tags = [], online, verified } = tutor;

    return (
        <div className="bg-white rounded-3xl shadow-card overflow-hidden">
            {/* Cover */}
            <div className="h-28 bg-gradient-to-r from-primary-500 via-violet-500 to-accent-500" />
            {/* Info */}
            <div className="px-6 pb-6">
                <div className="flex items-end gap-4 -mt-8 mb-4">
                    <div className="ring-4 ring-white rounded-2xl">
                        <AvatarPlaceholder name={name} size="lg" />
                    </div>
                    {online && <span className="mb-2 badge bg-emerald-50 text-emerald-600">🟢 Online</span>}
                    {verified && <span className="mb-2 badge bg-primary-50 text-primary-600">✅ Verified</span>}
                </div>
                <h2 className="text-2xl font-bold text-gray-900">{name}</h2>
                <p className="text-primary-600 font-medium">{skill}</p>
                <div className="flex items-center gap-2 mt-2">
                    <StarRating rating={rating} size="md" />
                    <span className="font-semibold text-gray-800">{rating}</span>
                    <span className="text-gray-400 text-sm">({reviewCount} reviews)</span>
                </div>
                <p className="text-gray-600 mt-4 leading-relaxed">{bio}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                    {tags.map((tag) => <span key={tag} className="badge bg-gray-100 text-gray-600">{tag}</span>)}
                </div>
                <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100 text-center">
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{sessions}</p>
                        <p className="text-xs text-gray-400">Sessions</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">${hourlyRate}</p>
                        <p className="text-xs text-gray-400">Per hour</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{reviewCount}</p>
                        <p className="text-xs text-gray-400">Reviews</p>
                    </div>
                </div>
            </div>

            {/* Reviews */}
            {reviews.length > 0 && (
                <div className="px-6 pb-6 border-t border-gray-100 pt-6">
                    <h3 className="font-bold text-gray-900 mb-4">Reviews</h3>
                    <div className="space-y-4">
                        {reviews.map((r) => (
                            <div key={r.id} className="flex gap-3">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                    {r.reviewer.slice(0, 1)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-sm text-gray-900">{r.reviewer}</span>
                                        <StarRating rating={r.rating} size="sm" />
                                        <span className="text-xs text-gray-400">{r.date}</span>
                                    </div>
                                    <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfileCard;
