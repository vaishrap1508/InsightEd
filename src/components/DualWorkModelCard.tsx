"use client";

import React from "react";
import { AttendanceSplit } from "@/types/student";
import { CompetencyDistribution } from "@/types/dashboard";

interface DualWorkModelCardProps {
  split?: AttendanceSplit;
  distribution?: CompetencyDistribution;
}

export const DualWorkModelCard: React.FC<DualWorkModelCardProps> = ({
  split,
  distribution,
}) => {
  // Use typed student AttendanceSplit data, falling back to legacy distribution if passed
  const theoryPercent = split?.theoryPercent ?? distribution?.categoryA.percentage ?? 82;
  const labPercent = split?.labPercent ?? distribution?.categoryB.percentage ?? 91;

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#14161C] border border-white/[0.07] p-6 shadow-card-dark transition-all duration-300 hover:border-white/[0.12]">
      {/* Header */}
      <div className="flex items-center justify-between pb-4">
        <h3 className="text-base font-bold text-white tracking-tight">
          Attendance Split
        </h3>
        <span className="text-xs text-zinc-500 font-medium">Theory vs Lab</span>
      </div>

      {/* Dual High-Contrast Bento Blocks */}
      <div className="grid grid-cols-2 gap-4">
        {/* Neon Lime Block: Theory */}
        <div
          className="group relative overflow-hidden rounded-[24px] p-6 transition-all duration-300 hover:scale-[1.02] shadow-[0_10px_25px_-5px_rgba(210,248,0,0.25)] cursor-pointer bg-[#D2F800]"
        >
          {/* Subtle top glare */}
          <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/20 rounded-t-[24px] opacity-0 group-hover:opacity-100 transition-opacity" />

          <div className="flex flex-col justify-between h-28">
            <span className="text-3xl lg:text-4xl font-extrabold tracking-tight tabular-nums text-[#010101]">
              {theoryPercent}%
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#010101]">
              THEORY
            </span>
          </div>
        </div>

        {/* Electric Indigo Block: Lab */}
        <div
          className="group relative overflow-hidden rounded-[24px] p-6 transition-all duration-300 hover:scale-[1.02] shadow-[0_10px_25px_-5px_rgba(88,67,228,0.35)] cursor-pointer bg-[#5843E4]"
        >
          {/* Subtle top glare */}
          <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/10 rounded-t-[24px] opacity-0 group-hover:opacity-100 transition-opacity" />

          <div className="flex flex-col justify-between h-28">
            <span className="text-3xl lg:text-4xl font-extrabold tracking-tight tabular-nums text-white">
              {labPercent}%
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-white/90">
              LAB
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
