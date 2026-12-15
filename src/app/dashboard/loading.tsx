import React from "react";

export default function DashboardLoading() {
  return (
    <div className="w-full flex flex-col gap-6 animate-pulse">
      {/* 3-Column Bento Grid Layout Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Column 1: Profile & Metrics Skeleton */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="rounded-[28px] bg-[#14161C]/80 border border-white/[0.06] p-6 min-h-[220px] flex flex-col justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/[0.06]" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-white/[0.08] rounded-md w-3/4" />
                <div className="h-3 bg-white/[0.04] rounded-md w-1/2" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-white/[0.05]">
              <div className="h-8 bg-white/[0.04] rounded-xl" />
              <div className="h-8 bg-white/[0.04] rounded-xl" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 min-h-[240px]">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-[22px] bg-[#14161C]/70 border border-white/[0.05] p-4 h-[110px] flex flex-col justify-between"
              >
                <div className="w-7 h-7 rounded-xl bg-white/[0.06]" />
                <div className="h-5 bg-white/[0.08] rounded w-2/3" />
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: Weekly Activity & Split Skeleton */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="rounded-[28px] bg-[#14161C]/80 border border-white/[0.06] p-6 min-h-[260px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="h-4 bg-white/[0.08] rounded w-1/3" />
              <div className="h-4 bg-white/[0.04] rounded-full w-20" />
            </div>
            <div className="w-48 h-32 mx-auto rounded-full border-4 border-white/[0.05] border-t-white/[0.15] mt-4" />
            <div className="h-3 bg-white/[0.04] rounded w-1/2 mx-auto mt-2" />
          </div>

          <div className="rounded-[28px] bg-[#14161C]/80 border border-white/[0.06] p-6 min-h-[140px] flex flex-col justify-between">
            <div className="h-4 bg-white/[0.08] rounded w-1/4 mb-4" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-24 rounded-[20px] bg-white/[0.05]" />
              <div className="h-24 rounded-[20px] bg-white/[0.05]" />
            </div>
          </div>
        </div>

        {/* Column 3: Calendar & Timeline Skeleton */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="rounded-[28px] bg-[#14161C]/80 border border-white/[0.06] p-6 min-h-[420px] flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div className="h-4 bg-white/[0.08] rounded w-1/3" />
              <div className="h-6 bg-white/[0.04] rounded-lg w-16" />
            </div>
            <div className="grid grid-cols-7 gap-2 mb-4">
              {Array.from({ length: 14 }).map((_, i) => (
                <div key={i} className="h-8 rounded-lg bg-white/[0.04]" />
              ))}
            </div>
            <div className="space-y-2 pt-4 border-t border-white/[0.05]">
              <div className="h-12 rounded-xl bg-white/[0.04]" />
              <div className="h-12 rounded-xl bg-white/[0.04]" />
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Notes Dock Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[120px]">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-[24px] bg-[#14161C]/60 border border-white/[0.05] p-5 h-[120px]"
          />
        ))}
      </div>
    </div>
  );
}

