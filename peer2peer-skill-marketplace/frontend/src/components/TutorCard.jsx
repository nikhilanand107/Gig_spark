import React from "react";
import { Link } from "react-router-dom";

export const AvatarPlaceholder = ({ name, size = "md" }) => {
    const initials = name ? name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "?";
    const sizeClasses = { sm: "w-10 h-10 text-sm", md: "w-14 h-14 text-base", lg: "w-20 h-20 text-xl", xl: "w-28 h-28 text-3xl" };
    const colors = ["from-primary-400 to-primary-600", "from-accent-400 to-accent-600", "from-violet-400 to-violet-600", "from-teal-400 to-teal-600", "from-rose-400 to-rose-600"];
    const colorIdx = name ? name.charCodeAt(0) % colors.length : 0;
    return (
        <div className={`${sizeClasses[size]} rounded-2xl bg-gradient-to-br ${colors[colorIdx]} flex items-center justify-center text-white font-bold flex-shrink-0`}>
            {initials}
        </div>
    );
};

const StarRating = ({ rating, size = "sm" }) => {
    const stars = Array.from({ length: 5 }, (_, i) => i + 1);
    const starSize = size === "sm" ? "w-3.5 h-3.5" : "w-5 h-5";
    return (
        <div className="flex items-center gap-0.5">
            {stars.map((s) => (
                <svg key={s} className={`${starSize} ${s <= Math.round(rating) ? "text-amber-400" : "text-gray-200"}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            ))}
        </div>
    );
};

const TutorCard = ({ tutor }) => {
    const { id, name, skill, rating, reviews, hourlyRate, sessions, bio, tags = [], online, verified } = tutor;

    return (
        <div className="card group cursor-pointer flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-start gap-4">
                <div className="relative">
                    <AvatarPlaceholder name={name} size="md" />
                    {online && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white" />
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-bold text-gray-900 truncate">{name}</h3>
                        {verified && (
                            <span title="Verified tutor" className="text-primary-500">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-primary-600 font-medium truncate">{skill}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <StarRating rating={rating} />
                        <span className="text-sm font-semibold text-gray-700">{rating}</span>
                        <span className="text-xs text-gray-400">({reviews} reviews)</span>
                    </div>
                </div>
            </div>

            {/* Bio */}
            <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">{bio}</p>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
                {tags.slice(0, 4).map((tag) => (
                    <span key={tag} className="badge bg-primary-50 text-primary-600">{tag}</span>
                ))}
            </div>

            {/* Stats */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {sessions} sessions
                    </span>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-gray-900">${hourlyRate}<span className="text-xs text-gray-400 font-normal">/hr</span></span>
                    <Link to={`/tutors/${id}`} className="btn-primary text-sm py-2 px-4">Book</Link>
                </div>
            </div>
        </div>
    );
};

export { StarRating };
export default TutorCard;
