"use client";

import React from "react";
import { useAuth } from "@/lib/auth";
import { StudentProfile } from "@/types/student";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { programLabel } from "@/lib/studentLabels";
import { CheckCircle2, FileText } from "lucide-react";

interface ProfileCardProps {
  profile: StudentProfile;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({ profile }) => {
  const { user } = useAuth();
  const displayName = user?.full_name || profile.name;
  const displayRoll = user?.roll_no || profile.rollNo;
  const displayEmail = user?.email || profile.email;
  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#14161C] border border-white/[0.07] p-6 shadow-card-dark transition-all duration-300 hover:border-white/[0.12]">
      {/* Subtle background ambient sheen */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.02] rounded-full blur-2xl pointer-events-none" />

      {/* Top Profile Summary */}
      <div className="flex items-center gap-4 pb-5 border-b border-white/[0.06]">
        {/* Avatar with status ring */}
        <div className="relative">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white/10 ring-2 ring-black/40">
            <Avatar name={displayName} src={profile.avatarUrl} />
          </div>
          {profile.isOnline && (
            <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#14161C] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-[#D2F800] fill-[#D2F800]/20" />
            </div>
          )}
        </div>

        {/* Name and Designation */}
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <h2 className="text-lg font-bold text-white tracking-tight">
              {displayName}
            </h2>
            <span className="w-1.5 h-1.5 rounded-full bg-[#D2F800]" />
          </div>
          <span className="text-xs text-zinc-400 font-medium">
            {programLabel(profile)}
          </span>
        </div>
      </div>

      {/* Metadata Attributes Grid */}
      <div className="grid grid-cols-2 gap-y-4 gap-x-3 py-5 text-xs border-b border-white/[0.06]">
        <div className="flex flex-col gap-0.5">
          <span className="text-zinc-500 font-medium">Roll No</span>
          <span className="text-zinc-200 font-semibold font-mono tracking-wide truncate">
            {displayRoll}
          </span>
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="text-zinc-500 font-medium">Section</span>
          <span className="text-zinc-200 font-semibold truncate">
            {profile.section}
          </span>
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="text-zinc-500 font-medium">Email</span>
          <span className="text-zinc-200 font-semibold truncate hover:text-white transition-colors">
            {displayEmail}
          </span>
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="text-zinc-500 font-medium">Mentor</span>
          <span className="text-zinc-200 font-semibold truncate" title={profile.mentorName}>
            {profile.mentorName}
          </span>
        </div>
      </div>

      {/* Quick Links Row */}
      <div className="pt-4 flex flex-col gap-2.5">
        <span className="text-xs text-zinc-500 font-medium">Quick links</span>
        <div className="flex items-center gap-2">
          {/* LinkedIn */}
          {profile.linkedinUrl && (
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-[#0A66C2] flex items-center justify-center text-white hover:scale-110 transition-transform shadow-sm"
              title="LinkedIn Profile"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
            </a>
          )}

          {/* GitHub */}
          {profile.githubUrl && (
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-[#24292e] border border-white/10 flex items-center justify-center text-white hover:scale-110 transition-transform shadow-sm"
              title="GitHub Repositories"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>
          )}

          {/* LeetCode */}
          {profile.leetcodeUrl && (
            <a
              href={profile.leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-[#FFA116]/15 border border-[#FFA116]/30 flex items-center justify-center text-[#FFA116] hover:scale-110 transition-transform shadow-sm"
              title="LeetCode Profile"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .666-1.607L9.36 7.79l5.084-5.404A1.378 1.378 0 0 0 13.483 0zm-2.885 10.104a1.375 1.375 0 0 0-.97 2.348l2.96 2.96a1.378 1.378 0 0 0 1.95-1.95l-2.96-2.96a1.374 1.374 0 0 0-.98-.398z" />
              </svg>
            </a>
          )}

          {/* Resume */}
          <Link
            href="/dashboard/career"
            className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 hover:scale-110 transition-transform shadow-sm"
            title="Resume and ATS score"
          >
            <FileText className="w-4 h-4" />
          </Link>
          {!profile.linkedinUrl && !profile.githubUrl && !profile.leetcodeUrl && (
            <Link
              href="/dashboard/settings"
              className="text-xs font-semibold text-zinc-400 hover:text-[#D2F800] transition-colors"
            >
              + Add your profile links
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
