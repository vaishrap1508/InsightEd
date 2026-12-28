"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { StudentProfile, AcademicSummary } from "@/types/student";
import { Avatar } from "@/components/Avatar";
import { programLabel } from "@/lib/studentLabels";
import {
  X,
  CheckCircle2,
  Mail,
  Calendar,
  UserCheck,
  KeyRound,
  LogOut,
} from "lucide-react";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLightMode: boolean;
  profile?: StudentProfile;
  academic?: AcademicSummary;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  isLightMode,
  profile,
  academic,
}) => {
  const { user, logout } = useAuth();

  if (!isOpen) return null;

  const handleSignOut = () => {
    onClose();
    logout();
  };

  const studentName = user?.full_name || profile?.name || "Student";
  const studentEmail = user?.email || profile?.email || "—";
  const studentRoll = user?.roll_no || profile?.rollNo || "—";
  const studentSection = profile?.section || "—";
  const studentMentor = profile?.mentorName || "Unassigned";
  const hasRecords = academic?.hasAcademicData !== false && academic?.hasAttendanceData !== false;
  const cgpa = academic?.cgpa ? academic.cgpa.toFixed(2) : "—";
  const attendanceValue = hasRecords ? academic?.attendancePercent : undefined;
  const attendance = attendanceValue !== undefined ? `${attendanceValue}%` : "—";
  const attendanceGap = (attendanceValue ?? 0) - 75;
  const credits = academic ? `${academic.creditsEarned}/${academic.totalCredits}` : "—";
  const creditsPercent = academic?.totalCredits
    ? Math.round((academic.creditsEarned / academic.totalCredits) * 100)
    : 0;
  const batch = profile?.batchYear
    ? `${profile.batchYear} – ${profile.batchYear + 4}`
    : "—";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-lg rounded-[32px] border p-6 sm:p-8 shadow-2xl transition-all ${
          isLightMode
            ? "bg-[#F0F4F8] border-[#A1ACAC]/40 text-[#010101]"
            : "bg-[#12141A] border-white/10 text-white"
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-6 right-6 p-2 rounded-xl transition-colors ${
            isLightMode
              ? "text-zinc-500 hover:bg-black/5 hover:text-black"
              : "text-zinc-400 hover:bg-white/10 hover:text-white"
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Profile Header */}
        <div className="flex items-center gap-5 mb-6">
          <div className="relative shrink-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-[#D2F800]/60 shadow-lg bg-zinc-800">
              <Avatar name={studentName} src={profile?.avatarUrl} className="text-2xl" />
            </div>
            <div
              className="absolute -bottom-1 -right-1 p-1 rounded-full bg-emerald-500 text-black shadow-md"
              title="Active account"
            >
              <CheckCircle2 className="w-4 h-4 fill-emerald-500 text-white" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{studentName}</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D2F800]/20 text-[#D2F800]">
                ACTIVE
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-medium mt-0.5">
              {programLabel(profile)}
            </p>
            <p className="text-xs font-mono text-zinc-500 mt-1">
              Roll: {studentRoll} • Section {studentSection}
            </p>
          </div>
        </div>

        {/* Key Student Vitals Grid */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div
            className={`p-3.5 rounded-2xl border text-center ${
              isLightMode
                ? "bg-white/70 border-[#A1ACAC]/20"
                : "bg-white/[0.03] border-white/[0.06]"
            }`}
          >
            <span className="text-[10px] text-zinc-400 uppercase font-semibold block">CGPA</span>
            <span className="text-xl font-extrabold text-[#D2F800] block mt-0.5">{cgpa}</span>
            <span className="text-[10px] text-zinc-500">out of 10</span>
          </div>

          <div
            className={`p-3.5 rounded-2xl border text-center ${
              isLightMode
                ? "bg-white/70 border-[#A1ACAC]/20"
                : "bg-white/[0.03] border-white/[0.06]"
            }`}
          >
            <span className="text-[10px] text-zinc-400 uppercase font-semibold block">Attendance</span>
            <span className="text-xl font-extrabold text-emerald-400 block mt-0.5">{attendance}</span>
            <span className="text-[10px] text-zinc-500">{attendanceValue === undefined
                ? "No records yet"
                : `${Math.abs(attendanceGap).toFixed(1)}% ${attendanceGap >= 0 ? "above" : "below"} 75%`}</span>
          </div>

          <div
            className={`p-3.5 rounded-2xl border text-center ${
              isLightMode
                ? "bg-white/70 border-[#A1ACAC]/20"
                : "bg-white/[0.03] border-white/[0.06]"
            }`}
          >
            <span className="text-[10px] text-zinc-400 uppercase font-semibold block">Credits</span>
            <span className="text-xl font-extrabold text-[#8B7CFF] block mt-0.5">{credits}</span>
            <span className="text-[10px] text-zinc-500">{creditsPercent}% complete</span>
          </div>
        </div>

        {/* Credentials & Contact Details */}
        <div
          className={`space-y-2.5 p-4 rounded-2xl border mb-6 text-xs ${
            isLightMode
              ? "bg-white/50 border-[#A1ACAC]/20"
              : "bg-white/[0.02] border-white/[0.05]"
          }`}
        >
          <div className="flex items-center justify-between py-1 border-b border-white/[0.04]">
            <span className="text-zinc-400 flex items-center gap-2">
              <Mail className="w-3.5 h-3.5" /> Email
            </span>
            <span className="font-mono text-zinc-300">{studentEmail}</span>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-white/[0.04]">
            <span className="text-zinc-400 flex items-center gap-2">
              <UserCheck className="w-3.5 h-3.5" /> Faculty Mentor
            </span>
            <span className="text-zinc-300 truncate max-w-[240px]">{studentMentor}</span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-zinc-400 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" /> Academic Batch
            </span>
            <span className="text-zinc-300">{batch}</span>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center gap-3">
          <Link
            href="/forgot-password"
            onClick={onClose}
            className="flex-1 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-xs font-semibold border border-white/10 transition-colors flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4" />
            <span>Change Password</span>
          </Link>
          <button
            onClick={handleSignOut}
            className="px-4 py-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold border border-rose-500/20 transition-colors flex items-center justify-center cursor-pointer"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
