"use client";

import React from "react";
import { AcademicSummary } from "@/types/student";
import { QuickMetricItem } from "@/types/dashboard";
import {
  GraduationCap,
  UserCheck,
  CheckCircle,
  Award,
  ClipboardCheck,
  Clock,
  Calendar,
  IndianRupee,
  Activity,
} from "lucide-react";

interface QuickMetricsGridProps {
  summary?: AcademicSummary;
  metrics?: QuickMetricItem[];
}

export const QuickMetricsGrid: React.FC<QuickMetricsGridProps> = ({
  summary,
  metrics,
}) => {
  // If typed student AcademicSummary is passed, map to 6 student academic tiles
  const tiles = summary
    ? [
        {
          id: "qm-cgpa",
          value: summary.cgpa ? summary.cgpa.toFixed(2) : "—",
          label: "CGPA",
          icon: <GraduationCap className="w-3.5 h-3.5 text-[#D2F800]" />,
          isHighlighted: summary.cgpa > 0,
        },
        {
          id: "qm-att",
          value: summary.hasAttendanceData === false ? "—" : `${summary.attendancePercent}%`,
          label: "Attendance %",
          icon: <UserCheck className="w-3.5 h-3.5 text-emerald-400" />,
          isHighlighted: summary.hasAttendanceData !== false && summary.attendancePercent >= 75,
        },
        {
          id: "qm-backlogs",
          value: `${summary.activeBacklogs}`,
          label: "Active backlogs",
          icon: <CheckCircle className="w-3.5 h-3.5 text-zinc-400" />,
        },
        {
          id: "qm-credits",
          value: `${summary.creditsEarned} / ${summary.totalCredits}`,
          label: "Credits earned",
          icon: <Award className="w-3.5 h-3.5 text-zinc-400" />,
        },
        {
          id: "qm-assignments",
          value: `${summary.assignmentsSubmitted} / ${summary.assignmentsSubmitted + summary.assignmentsPending}`,
          label: "Assignments submitted",
          icon: <ClipboardCheck className="w-3.5 h-3.5 text-zinc-400" />,
        },
        {
          id: "qm-study-hours",
          value: `${summary.weeklyStudyHours} hrs`,
          label: "Weekly study hours",
          icon: <Clock className="w-3.5 h-3.5 text-zinc-400" />,
        },
      ]
    : (metrics || []).map((m) => ({
        id: m.id,
        value: m.value,
        label: m.label,
        icon:
          m.iconType === "calendar" ? (
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
          ) : m.iconType === "check" ? (
            <CheckCircle className="w-3.5 h-3.5 text-[#D2F800]" />
          ) : m.iconType === "clock" ? (
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
          ) : m.iconType === "rupee" || m.iconType === "dollar" ? (
            <IndianRupee className="w-3.5 h-3.5 text-[#D2F800]" />
          ) : (
            <Activity className="w-3.5 h-3.5 text-zinc-400" />
          ),
        isHighlighted: m.isHighlighted,
      }));

  const hasNoData = summary?.hasAcademicData === false;

  if (hasNoData) {
    return (
      <div className="rounded-[22px] bg-[#14161C] border border-white/[0.06] p-6 text-center shadow-card-dark">
        <p className="text-sm font-bold text-white">No academic records yet</p>
        <p className="text-xs text-zinc-400 mt-1">
          Your CGPA, attendance, and credits will appear once semester enrollments are recorded.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {tiles.map((item) => (
        <div
          key={item.id}
          className="group relative overflow-hidden rounded-[22px] bg-[#14161C] border border-white/[0.06] p-4 transition-all duration-300 hover:border-white/[0.15] hover:-translate-y-0.5 shadow-card-dark"
        >
          {/* Subtle background glow on hover */}
          <div className="absolute inset-0 bg-white/[0.015] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

          <div className="flex flex-col justify-between h-full">
            {/* Top row with value and optional check badge */}
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl lg:text-2xl font-extrabold text-white tracking-tight tabular-nums">
                {item.value}
              </span>
              {item.isHighlighted && (
                <span className="text-xs font-semibold text-[#D2F800] bg-[#D2F800]/10 px-1.5 py-0.5 rounded-md">
                  ✓
                </span>
              )}
            </div>

            {/* Bottom label with icon */}
            <div className="flex items-center gap-1.5 mt-2 text-xs text-zinc-400 font-medium">
              {item.icon}
              <span className="leading-tight truncate">{item.label}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
