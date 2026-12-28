"use client";

import React, { useState, useEffect } from "react";
import { getAcademicSummary, getEnrolledSubjects } from "@/lib/api/dashboard";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { AcademicSummary, SubjectCourse as ApiSubjectCourse } from "@/types/student";
import {
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Calendar,
} from "lucide-react";

interface SubjectCourse {
  code: string;
  name: string;
  credits: number;
  currentGrade: string; // O, A+, A, B+, B
  gradePoint: number;   // 10, 9, 8, 7, 6
  attendancePercent: number;
  attendedClasses: number;
  totalClasses: number;
  safeBunkCount: number;
  syllabusCovered: number;
  currentInternalMarks: number | null;
}

const gradeLetterMap: { [key: number]: string } = {
  10: "O (Outstanding)",
  9: "A+ (Excellent)",
  8: "A (Very Good)",
  7: "B+ (Good)",
  6: "B (Above Average)",
  5: "C (Average)",
  4: "P (Pass)",
};

function mapApiSubjects(apiSubjects: ApiSubjectCourse[]): SubjectCourse[] {
  return apiSubjects.map((s) => {
    const gp = s.gradePoint ?? 8;
    const safeBunk =
      s.safeBunkCount ??
      (s.totalClasses > 0
        ? Math.max(0, Math.floor(s.attendedClasses / 0.75 - s.totalClasses))
        : 0);
    return {
      code: s.code,
      name: s.name,
      credits: s.credits,
      currentGrade: gradeLetterMap[gp] || `${gp}`,
      gradePoint: gp,
      attendancePercent: s.attendancePercent,
      attendedClasses: s.attendedClasses,
      totalClasses: s.totalClasses,
      safeBunkCount: safeBunk,
      syllabusCovered: s.syllabusCovered ?? 80,
      currentInternalMarks: s.currentInternalMarks,
    };
  });
}

interface AcademicIntelligenceViewProps {
  isLightMode: boolean;
}

export const AcademicIntelligenceView: React.FC<AcademicIntelligenceViewProps> = ({
  isLightMode,
}) => {
  const [subjects, setSubjects] = useState<SubjectCourse[]>([]);
  const [summary, setSummary] = useState<AcademicSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { dashboardData } = useDashboardUI();
  const semester = dashboardData.profile.semester;

  useEffect(() => {
    let active = true;
    Promise.all([getEnrolledSubjects(), getAcademicSummary()])
      .then(([subs, sum]) => {
        if (!active) return;
        setSubjects(mapApiSubjects(subs));
        setSummary(sum);
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn("Failed to load academic data:", err);
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const hasAcademicData = subjects.length > 0;
  const currentSemesterCredits = subjects.reduce((acc, s) => acc + s.credits, 0);
  const priorCompletedCredits =
    summary?.priorCredits ??
    Math.max(0, (summary?.creditsEarned ?? 0) - currentSemesterCredits);
  const priorCumulativeCGPA = summary?.priorCgpa ?? summary?.cgpa ?? 0;

  // Calculate live dynamic projected SGPA & CGPA based on slider adjustments
  const currentSemesterPoints = subjects.reduce(
    (acc, s) => acc + s.gradePoint * s.credits,
    0
  );
  const projectedSGPA =
    currentSemesterCredits > 0
      ? (currentSemesterPoints / currentSemesterCredits).toFixed(2)
      : "0.00";

  const totalCreditsForCgpa = priorCompletedCredits + currentSemesterCredits;
  const projectedCGPA =
    totalCreditsForCgpa > 0
      ? (
          (priorCumulativeCGPA * priorCompletedCredits +
            Number(projectedSGPA) * currentSemesterCredits) /
          totalCreditsForCgpa
        ).toFixed(2)
      : "0.00";

  const currentCgpa = summary?.cgpa ?? 0;
  const sgpaDelta = Number(projectedSGPA) - currentCgpa;

  const handleGradePointChange = (code: string, newPoint: number) => {
    setSubjects((prev) =>
      prev.map((s) =>
        s.code === code
          ? {
              ...s,
              gradePoint: newPoint,
              currentGrade: gradeLetterMap[newPoint] || `${newPoint}`,
            }
          : s
      )
    );
  };

  const totalAttended = subjects.reduce((sum, s) => sum + s.attendedClasses, 0);
  const totalHeld = subjects.reduce((sum, s) => sum + s.totalClasses, 0);
  const overallAttendance =
    totalHeld > 0
      ? Number(((totalAttended / totalHeld) * 100).toFixed(1))
      : summary?.attendancePercent ?? 0;

  return (
    <div className="flex flex-col gap-6 mt-6 animate-fade-in">
      {/* Top Banner & Telemetry Bar */}
      <div
        className={`rounded-[28px] p-6 lg:p-8 border shadow-card-dark transition-colors duration-300 ${
          isLightMode
            ? "bg-white border-[#E1E8E6]"
            : "bg-[#14161C] border-white/[0.07]"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/[0.06]">
          <div>
            <h2
              className={`text-2xl lg:text-3xl font-extrabold tracking-tight ${
                isLightMode ? "text-[#010101]" : "text-white"
              }`}
            >
              CGPA Predictive Sandbox
            </h2>
            <p
              className={`text-sm font-medium mt-1 ${
                isLightMode ? "text-[#5E6161]" : "text-zinc-400"
              }`}
            >
              Simulate midterm grades, monitor safe bunk attendance limits, and track semester trajectories.
            </p>
          </div>

          {/* Semester Selector Pill */}
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl border ${
                isLightMode
                  ? "bg-black/[0.04] border-black/[0.08] text-black"
                  : "bg-white/[0.05] border-white/[0.08] text-white"
              }`}
            >
              <Calendar className="w-4 h-4 text-[#D2F800]" />
              <span className="text-xs font-bold">{semester ? `Semester ${semester} (Current)` : "Current semester"}</span>
            </div>
          </div>
        </div>

        {/* 4 Hero Score Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Projected SGPA</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-[#D2F800] tabular-nums">
                {projectedSGPA}
              </span>
              <span className="text-xs font-bold text-zinc-400">/ 10.0</span>
            </div>
            <span
              className={`text-[11px] font-semibold mt-1 ${
                hasAcademicData && currentCgpa > 0 && sgpaDelta < 0 ? "text-amber-400" : "text-emerald-400"
              }`}
            >
              {hasAcademicData && currentCgpa === 0
                ? "From the sliders below"
                : hasAcademicData
                ? `${sgpaDelta >= 0 ? "+" : ""}${sgpaDelta.toFixed(2)} vs current CGPA`
                : "No academic records yet"}
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Projected CGPA</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                className={`text-3xl font-extrabold tabular-nums ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                {projectedCGPA}
              </span>
              <span className="text-xs font-bold text-zinc-400">/ 10.0</span>
            </div>
            <span className="text-[11px] text-zinc-400 font-semibold mt-1">
              {hasAcademicData
                ? currentCgpa > 0
                  ? `Current CGPA ${currentCgpa.toFixed(2)}`
                  : "Current CGPA not recorded"
                : "No academic records yet"}
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Overall Attendance</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                className={`text-3xl font-extrabold tabular-nums ${
                  overallAttendance >= 80 ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {totalHeld > 0 ? `${overallAttendance}%` : "—"}
              </span>
              <span className="text-xs font-bold text-zinc-400">&gt;75% Req.</span>
            </div>
            <span className="text-[11px] text-zinc-400 font-semibold mt-1">
              {hasAcademicData
                ? `${subjects.filter((s) => s.totalClasses > 0 && s.attendancePercent >= 75).length}/${subjects.filter((s) => s.totalClasses > 0).length} subjects compliant`
                : "No academic records yet"}
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Credits Registered</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                className={`text-3xl font-extrabold tabular-nums ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                {currentSemesterCredits}
              </span>
              <span className="text-xs font-bold text-zinc-400">Credits</span>
            </div>
            <span className="text-[11px] text-[#D2F800] font-semibold mt-1">
              {hasAcademicData
                ? `${summary?.creditsEarned ?? priorCompletedCredits} Total Completed`
                : "No academic records yet"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive What-If Simulator + Attendance Risk Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Interactive Grade Simulator */}
        <div
          className={`lg:col-span-8 rounded-[28px] p-6 lg:p-8 border shadow-card-dark ${
            isLightMode
              ? "bg-white border-[#E1E8E6]"
              : "bg-[#14161C] border-white/[0.07]"
          }`}
        >
          <div className="flex items-center justify-between pb-5 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#D2F800]/10 flex items-center justify-center text-[#D2F800]">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h3
                  className={`text-base font-bold tracking-tight ${
                    isLightMode ? "text-[#010101]" : "text-white"
                  }`}
                >
                  Interactive &quot;What-If&quot; Grade Simulator
                </h3>
                <span className="text-xs text-zinc-500">
                  Drag grade point sliders to calculate live impact on your final SGPA
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-[#D2F800] bg-[#D2F800]/10 px-3 py-1 rounded-full">
              Live Recalculation
            </span>
          </div>

          {/* Subject Rows with Sliders */}
          <div className="flex flex-col gap-4 mt-5">
            {!isLoading && !hasAcademicData && (
              <div className="p-8 rounded-2xl border border-dashed border-white/[0.08] text-center">
                <p className="text-sm font-bold text-white">No academic records yet</p>
                <p className="text-xs text-zinc-400 mt-1">
                  Enrolled subjects and What-If grade sliders will appear once your courses are added.
                </p>
              </div>
            )}
            {subjects.map((sub) => (
              <div
                key={sub.code}
                className={`p-4 rounded-2xl border transition-all ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6] hover:border-[#233E42]/30"
                    : "bg-[#1A1D24] border-white/[0.05] hover:border-white/[0.12]"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-zinc-400 px-2 py-0.5 rounded bg-black/20">
                      {sub.code}
                    </span>
                    <span
                      className={`text-sm font-bold tracking-tight ${
                        isLightMode ? "text-[#010101]" : "text-white"
                      }`}
                    >
                      {sub.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-400 font-medium">
                      {sub.credits} Credits
                    </span>
                    <span className="text-xs font-bold text-[#D2F800] bg-[#D2F800]/15 px-2.5 py-0.5 rounded-lg">
                      Point: {sub.gradePoint} / 10
                    </span>
                  </div>
                </div>

                {/* Slider bar */}
                <div className="flex items-center gap-4 mt-3">
                  <span className="text-xs font-semibold text-zinc-500">4</span>
                  <input
                    type="range"
                    min="4"
                    max="10"
                    step="1"
                    value={sub.gradePoint}
                    onChange={(e) =>
                      handleGradePointChange(sub.code, Number(e.target.value))
                    }
                    className="flex-1 accent-[#D2F800] h-2 bg-zinc-700 rounded-lg cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#D2F800]">10 (O)</span>
                </div>

                {/* Micro syllabus progress */}
                <div className="flex items-center justify-between text-[11px] text-zinc-500 mt-3 pt-2 border-t border-white/[0.04]">
                  <span>Syllabus covered: {sub.syllabusCovered}%</span>
                  <span>{sub.currentInternalMarks === null
                      ? "No mid marks yet"
                      : `Internal average: ${sub.currentInternalMarks}/30`}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column (4 cols): Safe Bunk Attendance Matrix */}
        <div
          className={`lg:col-span-4 rounded-[28px] p-6 lg:p-8 border shadow-card-dark flex flex-col justify-between ${
            isLightMode
              ? "bg-white border-[#E1E8E6]"
              : "bg-[#14161C] border-white/[0.07]"
          }`}
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3
                    className={`text-base font-bold tracking-tight ${
                      isLightMode ? "text-[#010101]" : "text-white"
                    }`}
                  >
                    Attendance & Safe Bunk
                  </h3>
                  <span className="text-xs text-zinc-500">
                    Calculated against 75% limit
                  </span>
                </div>
              </div>
            </div>

            {/* List of subjects attendance */}
            <div className="flex flex-col gap-3.5 mt-5">
              {!isLoading && !hasAcademicData && (
                <div className="p-6 rounded-2xl border border-dashed border-white/[0.08] text-center">
                  <p className="text-xs font-semibold text-zinc-400">
                    No academic records yet
                  </p>
                </div>
              )}
              {subjects.map((sub) => {
                const isWarning = sub.totalClasses > 0 && sub.safeBunkCount <= 1;
                return (
                  <div
                    key={sub.code}
                    className={`p-3.5 rounded-2xl border ${
                      isLightMode
                        ? "bg-[#F7FAF9] border-[#E1E8E6]"
                        : "bg-[#1A1D24] border-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold truncate max-w-[170px] ${
                          isLightMode ? "text-[#010101]" : "text-white"
                        }`}
                      >
                        {sub.name}
                      </span>
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          sub.totalClasses === 0
                            ? "text-zinc-500"
                            : sub.attendancePercent >= 85
                            ? "text-emerald-400"
                            : sub.attendancePercent >= 75
                            ? "text-amber-400"
                            : "text-rose-400"
                        }`}
                      >
                        {sub.totalClasses === 0 ? "—" : `${sub.attendancePercent}%`}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          sub.attendancePercent >= 85
                            ? "bg-emerald-400"
                            : "bg-amber-400"
                        }`}
                        style={{ width: `${sub.attendancePercent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] mt-2">
                      <span className="text-zinc-500">
                        {sub.attendedClasses}/{sub.totalClasses} classes
                      </span>
                      <span
                        className={`font-semibold ${
                          isWarning
                            ? "text-amber-400 flex items-center gap-1"
                            : "text-[#D2F800]"
                        }`}
                      >
                        {isWarning && <AlertTriangle className="w-3 h-3" />}
                        {sub.safeBunkCount === 0
                          ? "0 Safe Bunks"
                          : `${sub.safeBunkCount} Safe Bunks`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
