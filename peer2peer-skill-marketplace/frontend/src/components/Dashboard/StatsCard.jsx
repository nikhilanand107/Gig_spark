import React from "react";

const StatsCard = ({ label, value, icon, trend, color = "primary" }) => {
    const colorMap = {
        primary: { grad: "from-primary-400 to-primary-600", bg: "bg-primary-50", text: "text-primary-600" },
        accent: { grad: "from-accent-400 to-accent-600", bg: "bg-orange-50", text: "text-orange-600" },
        emerald: { grad: "from-emerald-400 to-emerald-600", bg: "bg-emerald-50", text: "text-emerald-600" },
        violet: { grad: "from-violet-400 to-violet-600", bg: "bg-violet-50", text: "text-violet-600" },
    };
    const { grad: gradPart, bg: bgPart } = colorMap[color] || colorMap.primary;

    return (
        <div className="bg-white rounded-3xl shadow-card p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradPart} ${bgPart} flex items-center justify-center text-xl`}>
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-500 font-medium">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
            {trend && (
                <div className={`text-xs font-semibold ${trend > 0 ? "text-emerald-500" : "text-red-400"}`}>
                    {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
                </div>
            )}
        </div>
    );
};

export default StatsCard;
