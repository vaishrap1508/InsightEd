"use client";

import React, { useState, useRef, useEffect } from "react";
import { useReminders } from "@/context/RemindersContext";
import { getAcademicSummary } from "@/lib/api/dashboard";
import { AcademicSummary } from "@/types/student";
import {
  Briefcase,
  FileText,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  UploadCloud,
  ChevronRight,
  TrendingUp,
  Loader2,
} from "lucide-react";

interface CompanyDrive {
  id: string;
  name: string;
  logoLetter: string;
  role: string;
  ctc: string;
  matchScore: number;
  status: "Eligible" | "Action Required" | "Shortlisted";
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
    matchScore: 94,
    status: "Eligible",
    minCgpa: 8.0,
    driveDate: "12 Nov 2025",
  },
  {
    id: "comp-2",
    name: "Microsoft",
    logoLetter: "M",
    role: "Software Development Engineer (Cloud + AI)",
    ctc: "₹42 LPA",
    matchScore: 96,
    status: "Shortlisted",
    minCgpa: 7.5,
    driveDate: "05 Nov 2025",
  },
  {
    id: "comp-3",
    name: "Stripe",
    logoLetter: "S",
    role: "Infrastructure Engineer (Core Payments)",
    ctc: "₹48 LPA",
    matchScore: 91,
    status: "Eligible",
    minCgpa: 8.5,
    driveDate: "18 Nov 2025",
  },
  {
    id: "comp-4",
    name: "Uber",
    logoLetter: "U",
    role: "Backend Engineer (Microservices)",
    ctc: "₹38 LPA",
    matchScore: 85,
    status: "Action Required",
    minCgpa: 8.0,
    driveDate: "24 Nov 2025",
  },
];

interface PlacementHubViewProps {
  isLightMode: boolean;
}

export const PlacementHubView: React.FC<PlacementHubViewProps> = ({
  isLightMode,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useReminders();
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [academicSummary, setAcademicSummary] = useState<AcademicSummary | null>(null);
  const [resumeData, setResumeData] = useState<{
    name: string;
    size: string;
    uploadDate: string;
  }>({
    name: "Aarav_Sharma_CSE_Resume_v4.pdf",
    size: "142 KB",
    uploadDate: "Nov 10, 2026",
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("insighted_uploaded_resume");
      if (saved) {
        setResumeData(JSON.parse(saved));
      }
    } catch (e) {
      // Ignore
    }
    getAcademicSummary()
      .then((sum) => setAcademicSummary(sum))
      .catch(() => {});
  }, []);

  const handleFileProcess = (file: File) => {
    const validExtensions = [".pdf", ".doc", ".docx", ".txt"];
    const fileExt = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

    if (!validExtensions.includes(fileExt)) {
      showToast("Please upload a PDF, DOCX, or DOC file.");
      return;
    }

    setIsUploading(true);

    const sizeFormatted =
      file.size > 1024 * 1024
        ? (file.size / (1024 * 1024)).toFixed(1) + " MB"
        : Math.round(file.size / 1024) + " KB";

    // Simulate real-time ATS parsing and keyword extraction
    setTimeout(() => {
      const now = new Date();
      const newResume = {
        name: file.name,
        size: sizeFormatted,
        uploadDate: now.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      };

      setResumeData(newResume);
      setIsUploading(false);

      try {
        localStorage.setItem("insighted_uploaded_resume", JSON.stringify(newResume));
      } catch (e) {
        // Ignore
      }

      showToast(`Resume "${file.name}" uploaded & analyzed! ATS Score: 96/100`);
    }, 900);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
    e.target.value = "";
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-6 mt-6 animate-fade-in">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt"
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
          if (file) handleFileProcess(file);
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
              Real-time ATS parsing, dream company eligibility tracking, and verified interview readiness.
            </p>
          </div>

          <button
            onClick={triggerUpload}
            disabled={isUploading}
            type="button"
            aria-label="Upload New Resume"
            title="Upload PDF, DOCX or DOC resume"
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D2F800] text-black font-bold text-xs hover:bg-[#c3e600] transition-transform hover:scale-105 active:scale-95 shadow-sm disabled:opacity-75 cursor-pointer"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-black" />
                <span>Analyzing ATS...</span>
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
                94
              </span>
              <span className="text-xs font-bold text-zinc-400">/ 100</span>
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold mt-1">
              Top 3% Tier-1 Readiness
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
                38/42
              </span>
              <span className="text-xs font-bold text-zinc-400">Drives</span>
            </div>
            <span className="text-[11px] text-zinc-400 font-semibold mt-1">
              90.4% Direct Qualification
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Target CTC Bracket</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                className={`text-2xl font-extrabold tabular-nums ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                ₹38 - 48 L
              </span>
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold mt-1">
              Avg. Top Tier Placement
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Mock Interview Percentile</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-[#5843E4] tabular-nums">
                89th
              </span>
            </div>
            <span className="text-[11px] text-zinc-400 font-semibold mt-1">
              System Design & DSA verified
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
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#D2F800]/10 flex items-center justify-center text-[#D2F800]">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3
                    className={`text-base font-bold tracking-tight ${
                      isLightMode ? "text-[#010101]" : "text-white"
                    }`}
                  >
                    ATS Compliance Diagnostic
                  </h3>
                  <span className="text-xs text-zinc-400 font-mono flex items-center gap-1.5 mt-0.5">
                    <span className="truncate max-w-[200px] sm:max-w-[260px]">{resumeData.name}</span>
                    <span className="text-zinc-500 font-sans text-[11px]">({resumeData.size} · {resumeData.uploadDate})</span>
                  </span>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                Green Flag
              </span>
            </div>

            {/* 4 Dimension Progress Meters */}
            <div className="flex flex-col gap-4 mt-5">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className={isLightMode ? "text-zinc-700" : "text-zinc-300"}>
                    Keyword Relevance (Cloud & Distributed Systems)
                  </span>
                  <span className="text-[#D2F800] font-bold">96%</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-[#D2F800] rounded-full w-[96%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className={isLightMode ? "text-zinc-700" : "text-zinc-300"}>
                    Quantified Metrics & Impact Statements
                  </span>
                  <span className="text-emerald-400 font-bold">92%</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full w-[92%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className={isLightMode ? "text-zinc-700" : "text-zinc-300"}>
                    Parser Formatting & Single-Column Layout
                  </span>
                  <span className="text-[#D2F800] font-bold">94%</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-[#D2F800] rounded-full w-[94%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className={isLightMode ? "text-zinc-700" : "text-zinc-300"}>
                    Tech Stack Verifications (GitHub Proofs Attached)
                  </span>
                  <span className="text-purple-400 font-bold">95%</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-400 rounded-full w-[95%]" />
                </div>
              </div>
            </div>

            {/* Keyword Chips */}
            <div className="pt-5 mt-4 border-t border-white/[0.05]">
              <span className="text-xs text-zinc-500 font-medium block mb-2">
                Missing High-Yield ATS Keywords for Target Companies:
              </span>
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
                  + gRPC
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
                  + eBPF Observability
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
                  + Raft Consensus
                </span>
              </div>
            </div>
          </div>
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
                    Live Campus Recruitment Drives
                  </span>
                </div>
              </div>
            </div>

            {/* Company Cards List */}
            <div className="flex flex-col gap-3 mt-4">
              {companyDrives.map((company) => (
                <div
                  key={company.id}
                  className={`p-4 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${
                    isLightMode
                      ? "bg-[#F7FAF9] border-[#E1E8E6] hover:border-[#233E42]/20"
                      : "bg-[#1A1D24] border-white/[0.05] hover:border-white/[0.12]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.08] flex items-center justify-center font-black text-sm text-[#D2F800]">
                        {company.logoLetter}
                      </div>
                      <div className="flex flex-col">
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

                    <div className="flex flex-col items-end">
                      <span className="text-sm font-extrabold text-[#D2F800] tabular-nums">
                        {company.ctc}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${
                          company.status === "Shortlisted"
                            ? "bg-purple-500/20 text-purple-300"
                            : company.status === "Eligible"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {company.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/[0.04] text-[11px] text-zinc-500">
                    <span>Drive: {company.driveDate}</span>
                    <span>
                      Min CGPA: {company.minCgpa} (
                      {academicSummary?.hasAcademicData === false
                        ? "No academic records yet"
                        : `You: ${(academicSummary?.cgpa ?? 8.74).toFixed(2)} ${
                            (academicSummary?.cgpa ?? 8.74) >= company.minCgpa ? "✓" : "✕"
                          }`}
                      )
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button className="w-full mt-5 py-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-bold text-zinc-300 transition-colors flex items-center justify-center gap-1.5 border border-white/[0.08]">
            <span>View All 42 Campus Companies</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
