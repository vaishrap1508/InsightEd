"use client";

import React from "react";
import { HeaderStats } from "@/types/student";
import { HeaderMetric } from "@/types/dashboard";
import { Plus } from "lucide-react";

interface HeaderBarProps {
  title: string;
  subtitle: string;
  stats?: HeaderStats;
  metrics?: HeaderMetric[];
  is3DMode?: boolean;
  setIs3DMode?: (val: boolean) => void;
  isLightMode: boolean;
  setIsLightMode?: (val: boolean) => void;
  onAddReminder?: () => void;
  onAddTask?: () => void;
  showActions?: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  title,
  subtitle,
  stats,
  metrics = [],
  isLightMode,
  onAddReminder,
  onAddTask,
  showActions = true,
}) => {
  const handleAdd = onAddReminder || onAddTask;

  // Derive metric items from stats if available, otherwise fallback to metrics prop
  const displayMetrics = stats
    ? [
        {
          id: "stat-classes",
          label: "Classes today",
          value: stats.classesToday,
          delta: "today",
        },
        {
          id: "stat-assignments",
          label: "Assignments due",
          value: stats.assignmentsDue,
          delta: "due",
        },
        {
          id: "stat-exam",
          label: "Days to next exam",
          value: stats.daysToNextExam,
          delta: "days",
        },
      ]
    : metrics;

  return (
    <header
      className={`flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 pt-2 border-b transition-colors duration-300 ${
        isLightMode ? "border-black/[0.08]" : "border-white/[0.06]"
      }`}
    >
      {/* Title & Subtitle */}
      <div>
        <div className="flex items-center gap-3">
          <span
            className={`text-xs font-bold tracking-wider uppercase ${
              isLightMode ? "text-[#5E6161]" : "text-zinc-400"
            }`}
          >
            INSIGHTED / DASHBOARD
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#D2F800] animate-pulse" />
        </div>
        <h1
          className={`text-3xl lg:text-4xl font-extrabold tracking-tight mt-1 transition-colors ${
            isLightMode ? "text-[#010101]" : "text-white"
          }`}
        >
          {title}
        </h1>
        <p
          className={`text-sm font-medium mt-1 transition-colors ${
            isLightMode ? "text-[#5E6161]" : "text-zinc-400"
          }`}
        >
          {subtitle}
        </p>
      </div>

      {/* Top Right Stats & Actions Row */}
      {showActions && (
        <div className="flex flex-wrap items-center gap-6 lg:gap-8">
          {displayMetrics.length > 0 && (
            <div className="flex items-center gap-6 lg:gap-7">
              {displayMetrics.map((m) => (
                <div key={m.id} className="flex flex-col">
                  <span
                    className={`text-xs font-medium mb-0.5 ${
                      isLightMode ? "text-[#5E6161]" : "text-zinc-400"
                    }`}
                  >
                    {m.label}
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`text-2xl font-bold tracking-tight tabular-nums transition-colors ${
                        isLightMode ? "text-[#010101]" : "text-white"
                      }`}
                    >
                      {m.value}
                    </span>
                    {m.delta && (
                      <span className="text-xs font-bold text-[#D2F800] leading-none">
                        {m.delta.includes("↗") ? m.delta : `↗ ${m.delta}`}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action Button: + Add reminder */}
          {handleAdd && (
            <button
              onClick={handleAdd}
              className="group relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D2F800] text-black font-bold text-sm tracking-tight shadow-[0_0_24px_-4px_rgba(210,248,0,0.4)] hover:bg-[#c3e600] hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <Plus className="w-4 h-4 stroke-[3] group-hover:rotate-90 transition-transform duration-300" />
              <span>Add reminder</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
