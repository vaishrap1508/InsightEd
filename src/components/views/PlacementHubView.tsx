"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useReminders } from "@/context/RemindersContext";
import { getAcademicSummary } from "@/lib/api/dashboard";
import {
  getCareerRecommendations,
  getLatestResume,
  uploadResume,
} from "@/lib/api/career";
import {
  AcademicSummary,
  CareerRecommendationsResponse,
  ResumeAnalysis,
} from "@/types/student";
import {
  Briefcase,
  FileText,
  UploadCloud,
  Loader2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface CompanyDrive {
  id: string;
  name: string;
  logoLetter: string;
  role: string;
  ctc: string;
  minCgpa: number;
  driveDate: string;
}

const companyDrives: CompanyDrive[] = [
  {
    id: "comp-1",
    name: "Google",
    logoLetter: "G",
    role: "Software Engineer (Distributed Systems)",
    ctc: "₹45 LPA",
    minCgpa: 8.0,
    driveDate: "12 Nov 2026",
  },
  {
    id: "comp-2",
    name: "Microsoft",
    logoLetter: "M",
    role: "Software Development Engineer (Cloud + AI)",
    ctc: "₹42 LPA",
    minCgpa: 7.5,
    driveDate: "05 Nov 2026",
  },
  {
    id: "comp-3",
    name: "Stripe",
    logoLetter: "S",
    role: "Infrastructure Engineer (Core Payments)",
    ctc: "₹48 LPA",
    minCgpa: 8.5,
    driveDate: "18 Nov 2026",
  },
  {
    id: "comp-4",
    name: "Uber",
    logoLetter: "U",
    role: "Backend Engineer (Microservices)",
    ctc: "₹38 LPA",
    minCgpa: 8.0,
    driveDate: "24 Nov 2026",
  },
];

interface PlacementHubViewProps {
  isLightMode: boolean;
}

function formatUploadDate(iso: string | null): string {
  if (!iso) return "Just now";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export const PlacementHubView: React.FC<PlacementHubViewProps> = ({
  isLightMode,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useReminders();
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [academicSummary, setAcademicSummary] = useState<AcademicSummary | null>(null);
  const [resume, setResume] = useState<ResumeAnalysis | null>(null);
  const [recommendationsData, setRecommendationsData] =
    useState<CareerRecommendationsResponse | null>(null);

  const loadCareerData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [sumRes, resumeRes, recRes] = await Promise.allSettled([
        getAcademicSummary(),
        getLatestResume(),
        getCareerRecommendations(),
      ]);
      if (sumRes.status === "fulfilled") {
        setAcademicSummary(sumRes.value);
      }
      if (resumeRes.status === "fulfilled") {
        setResume(resumeRes.value.has_resume ? resumeRes.value.resume : null);
      }
      if (recRes.status === "fulfilled") {
        setRecommendationsData(recRes.value);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCareerData();
  }, [loadCareerData]);

  const handleFileProcess = async (file: File) => {
    const fileExt = file.name.includes(".")
      ? file.name.substring(file.name.lastIndexOf(".")).toLowerCase()
      : "";

    if (fileExt !== ".pdf" && file.type !== "application/pdf") {
      showToast("Please upload a PDF file (.pdf).");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast("Resume exceeds the 2 MB size limit.");
      return;
    }

    setIsUploading(true);
    try {
      const res = await uploadResume(file);
      if (res.has_resume && res.resume) {
        setResume(res.resume);
        showToast(
          `Resume "${res.resume.filename}" analyzed! ATS Score: ${res.resume.ats_score}/100`
        );
      }
      try {
        const recRes = await getCareerRecommendations();
        setRecommendationsData(recRes);
      } catch {
        // Non-blocking refresh
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to analyze resume PDF.";
      showToast(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFileProcess(file);
    }
    e.target.value = "";
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const studentCgpa = academicSummary?.cgpa ?? 0;
  const hasAcademicData = (academicSummary?.hasAcademicData ?? false) && studentCgpa > 0;
  const studentBacklogs = academicSummary?.activeBacklogs ?? 0;
  const eligibleCount = hasAcademicData
    ? companyDrives.filter(
        (c) => studentCgpa >= c.minCgpa && studentBacklogs === 0
      ).length
    : 0;

  const topRoles = recommendationsData?.recommendations.slice(0, 3) ?? [];
  const topRole = topRoles[0] ?? null;

  const atsBadge =
    resume && resume.ats_score >= 75
      ? { label: "Strong Fit", classes: "text-emerald-400 bg-emerald-500/10" }
      : resume && resume.ats_score >= 50
      ? { label: "Moderate", classes: "text-amber-400 bg-amber-500/10" }
      : { label: "Needs Work", classes: "text-rose-400 bg-rose-500/10" };

  return (
    <div className="flex flex-col gap-6 mt-6 animate-fade-in">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Top Placement Banner with Drag & Drop */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void handleFileProcess(file);
        }}
        className={`rounded-[28px] p-6 lg:p-8 border shadow-card-dark transition-all duration-300 ${
          isDragOver
            ? "border-[#D2F800] ring-2 ring-[#D2F800]/30 bg-[#D2F800]/[0.02]"
            : isLightMode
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
              AI ATS Resume Analyzer
            </h2>
            <p
              className={`text-sm font-medium mt-1 ${
                isLightMode ? "text-[#5E6161]" : "text-zinc-400"
              }`}
            >
              Real-time PDF skill extraction, TF-IDF career role matching, and academic eligibility checks.
            </p>
          </div>

          <button
            onClick={triggerUpload}
            disabled={isUploading}
            type="button"
            aria-label="Upload New Resume"
            title="Upload PDF resume (max 2 MB)"
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D2F800] text-black font-bold text-xs hover:bg-[#c3e600] transition-transform hover:scale-105 active:scale-95 shadow-sm disabled:opacity-75 cursor-pointer"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-black" />
                <span>Analyzing PDF...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4 stroke-[2.5]" />
                <span>Upload New Resume</span>
              </>
            )}
          </button>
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
            <span className="text-xs text-zinc-500 font-medium">ATS Resume Score</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-[#D2F800] tabular-nums">
                {resume ? resume.ats_score : "--"}
              </span>
              <span className="text-xs font-bold text-zinc-400">/ 100</span>
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold mt-1 block truncate">
              {resume?.target_role_title
                ? `Target: ${resume.target_role_title}`
                : "Upload a PDF resume"}
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Company Eligibility</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                className={`text-3xl font-extrabold tabular-nums ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                {hasAcademicData ? `${eligibleCount}/${companyDrives.length}` : "--"}
              </span>
              <span className="text-xs font-bold text-zinc-400">Drives</span>
            </div>
            <span className="text-[11px] text-zinc-400 font-semibold mt-1 block">
              {hasAcademicData
                ? `CGPA ${studentCgpa.toFixed(2)} · ${studentBacklogs} backlogs`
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
            <span className="text-xs text-zinc-500 font-medium">Best Role Match</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-[#5843E4] tabular-nums">
                {resume && topRole ? `${Math.round(topRole.match_pct)}%` : "--"}
              </span>
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold mt-1 block truncate">
              {resume && topRole ? topRole.title : "Awaiting resume skills"}
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Extracted Skills</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                className={`text-3xl font-extrabold tabular-nums ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                {resume ? resume.extracted_skills.length : 0}
              </span>
              <span className="text-xs font-bold text-zinc-400">Skills</span>
            </div>
            <span className="text-[11px] text-zinc-400 font-semibold mt-1 block">
              {resume
                ? `${resume.word_count} words · ${resume.sections_found}/5 sections`
                : "PDF max 2 MB"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: ATS Breakdown + Company Eligibility Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Real-Time ATS Analyzer (6 cols) */}
        <div
          className={`lg:col-span-6 rounded-[28px] p-6 lg:p-8 border shadow-card-dark flex flex-col justify-between ${
            isLightMode
              ? "bg-white border-[#E1E8E6]"
              : "bg-[#14161C] border-white/[0.07]"
          }`}
        >
          {isLoading ? (
            <div className="flex flex-col gap-4 py-8 animate-pulse">
              <div className="h-6 w-48 rounded bg-white/[0.06]" />
              <div className="h-3 w-full rounded bg-white/[0.05]" />
              <div className="h-3 w-full rounded bg-white/[0.05]" />
              <div className="h-3 w-full rounded bg-white/[0.05]" />
              <div className="h-3 w-3/4 rounded bg-white/[0.05]" />
            </div>
          ) : !resume ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-4 gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#D2F800]/10 border border-[#D2F800]/20 flex items-center justify-center text-[#D2F800]">
                <FileText className="w-6 h-6" />
              </div>
              <h3
                className={`text-base font-bold ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                No resume uploaded yet
              </h3>
              <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
                Upload a text-based PDF resume (up to 2 MB) to compute your ATS score, extract technical skills, and generate personalized career role recommendations.
              </p>
              <button
                type="button"
                onClick={triggerUpload}
                className="mt-2 px-5 py-2.5 rounded-full bg-[#D2F800] text-black font-bold text-xs hover:bg-[#c3e600] transition-transform hover:scale-105 cursor-pointer"
              >
                Upload PDF Resume
              </button>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#D2F800]/10 flex items-center justify-center text-[#D2F800] shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`text-base font-bold tracking-tight ${
                        isLightMode ? "text-[#010101]" : "text-white"
                      }`}
                    >
                      ATS Compliance Diagnostic
                    </h3>
                    <span className="text-xs text-zinc-400 font-mono flex items-center gap-1.5 mt-0.5">
                      <span className="truncate max-w-[180px] sm:max-w-[240px]">
                        {resume.filename}
                      </span>
                      <span className="text-zinc-500 font-sans text-[11px] shrink-0">
                        ({formatUploadDate(resume.uploaded_at)})
                      </span>
                    </span>
                  </div>
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${atsBadge.classes}`}
                >
                  {atsBadge.label}
                </span>
              </div>

              {/* 4 Sub-score Bars */}
              <div className="flex flex-col gap-4 mt-5">
                {[
                  {
                    label: "Keyword Relevance",
                    value: resume.sub_scores.keyword_relevance,
                    barClass: "bg-[#D2F800]",
                    textClass: "text-[#D2F800]",
                  },
                  {
                    label: "Quantified Impact",
                    value: resume.sub_scores.quantified_impact,
                    barClass: "bg-emerald-400",
                    textClass: "text-emerald-400",
                  },
                  {
                    label: "Structure & Length",
                    value: resume.sub_scores.structure_length,
                    barClass: "bg-[#D2F800]",
                    textClass: "text-[#D2F800]",
                  },
                  {
                    label: "Profile Links",
                    value: resume.sub_scores.profile_links,
                    barClass: "bg-purple-400",
                    textClass: "text-purple-400",
                  },
                ].map((metric) => (
                  <div key={metric.label}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className={isLightMode ? "text-zinc-700" : "text-zinc-300"}>
                        {metric.label}
                      </span>
                      <span className={`${metric.textClass} font-bold tabular-nums`}>
                        {metric.value}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${metric.barClass} rounded-full transition-all duration-500`}
                        style={{ width: `${Math.min(100, Math.max(0, metric.value))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Missing Keywords Chips */}
              <div className="pt-5 mt-5 border-t border-white/[0.05]">
                <span className="text-xs text-zinc-500 font-medium block mb-2">
                  {resume.missing_keywords.length > 0
                    ? `Missing Required Skills (${resume.target_role_title || "Target Role"}):`
                    : `Skill Coverage (${resume.target_role_title || "Target Role"}):`}
                </span>
                {resume.missing_keywords.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {resume.missing_keywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold"
                      >
                        + {kw}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>All target role skills detected in your resume.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Company Eligibility Matrix (6 cols) */}
        <div
          className={`lg:col-span-6 rounded-[28px] p-6 lg:p-8 border shadow-card-dark flex flex-col justify-between ${
            isLightMode
              ? "bg-white border-[#E1E8E6]"
              : "bg-[#14161C] border-white/[0.07]"
          }`}
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#5843E4]/10 flex items-center justify-center text-[#5843E4]">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h3
                    className={`text-base font-bold tracking-tight ${
                      isLightMode ? "text-[#010101]" : "text-white"
                    }`}
                  >
                    Dream Company Eligibility Matrix
                  </h3>
                  <span className="text-xs text-zinc-500">
                    CGPA &amp; Backlog Check against Campus Drives
                  </span>
                </div>
              </div>
            </div>

            {/* Company Cards List */}
            <div className="flex flex-col gap-3 mt-4">
              {companyDrives.map((company) => {
                const meetsCgpa = hasAcademicData && studentCgpa >= company.minCgpa;
                const meetsBacklog = hasAcademicData && studentBacklogs === 0;
                const isEligible = meetsCgpa && meetsBacklog;
                const statusLabel = !hasAcademicData
                  ? "Pending Records"
                  : isEligible
                  ? "Eligible"
                  : studentBacklogs > 0
                  ? "Backlog Hold"
                  : "Needs CGPA";

                return (
                  <div
                    key={company.id}
                    className={`p-4 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${
                      isLightMode
                        ? "bg-[#F7FAF9] border-[#E1E8E6] hover:border-[#233E42]/20"
                        : "bg-[#1A1D24] border-white/[0.05] hover:border-white/[0.12]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white/[0.08] flex items-center justify-center font-black text-sm text-[#D2F800] shrink-0">
                          {company.logoLetter}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span
                            className={`text-sm font-bold tracking-tight ${
                              isLightMode ? "text-[#010101]" : "text-white"
                            }`}
                          >
                            {company.name}
                          </span>
                          <span className="text-xs text-zinc-400 font-medium truncate max-w-[200px]">
                            {company.role}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-sm font-extrabold text-[#D2F800] tabular-nums">
                          {company.ctc}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${
                            !hasAcademicData
                              ? "bg-zinc-700/60 text-zinc-300"
                              : isEligible
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/[0.04] text-[11px] text-zinc-500">
                      <span>Drive: {company.driveDate}</span>
                      <span>
                        Min CGPA: {company.minCgpa.toFixed(1)} (
                        {!hasAcademicData
                          ? "No academic records yet"
                          : `You: ${studentCgpa.toFixed(2)} ${
                              isEligible ? "✓" : "✕"
                            }`}
                        )
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Career Roles (Top 3) */}
      <div
        className={`rounded-[28px] p-6 lg:p-8 border shadow-card-dark ${
          isLightMode
            ? "bg-white border-[#E1E8E6]"
            : "bg-[#14161C] border-white/[0.07]"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#D2F800]/10 flex items-center justify-center text-[#D2F800]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3
                className={`text-base font-bold tracking-tight ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                Recommended roles
              </h3>
              <span className="text-xs text-zinc-500">
                Top 3 matches ranked by TF-IDF similarity and weighted skill coverage
              </span>
            </div>
          </div>
        </div>

        {!resume && !recommendationsData?.has_skills ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-zinc-400">
            <AlertCircle className="w-4 h-4 text-zinc-500" />
            <span>Upload your PDF resume above to unlock ranked career role recommendations.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
            {topRoles.map((item, idx) => (
              <div
                key={item.role_id}
                className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 ${
                  idx === 0
                    ? isLightMode
                      ? "bg-[#F7FAF9] border-[#D2F800]/60"
                      : "bg-[#1A1D24] border-[#D2F800]/30"
                    : isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.06]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Rank #{idx + 1}
                    </span>
                    <span className="text-xs font-extrabold text-[#D2F800] bg-[#D2F800]/10 px-2.5 py-0.5 rounded-full tabular-nums">
                      {Math.round(item.match_pct)}% Match
                    </span>
                  </div>
                  <h4
                    className={`text-base font-bold mt-2 ${
                      isLightMode ? "text-[#010101]" : "text-white"
                    }`}
                  >
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Skill coverage {Math.round(item.coverage * 100)}% · Text similarity{" "}
                    {Math.round(item.cosine_similarity * 100)}%
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.05]">
                  <span className="text-[11px] text-zinc-500 font-semibold block mb-1.5">
                    {item.missing_skills.length > 0 ? "Missing skills" : "Missing skills: None"}
                  </span>
                  {item.missing_skills.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {item.missing_skills.slice(0, 4).map((ms) => (
                        <span
                          key={ms.skill_id}
                          className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-semibold"
                        >
                          {ms.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[11px] text-emerald-400 font-semibold">
                      All required skills met
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
