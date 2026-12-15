"use client";

import React, { useState } from "react";
import { WeeklyActivity } from "@/types/student";
import { ProductivityTelemetry } from "@/types/dashboard";

interface SegmentedArcGaugeProps {
  activity?: WeeklyActivity;
  telemetry?: ProductivityTelemetry;
}

export const SegmentedArcGauge: React.FC<SegmentedArcGaugeProps> = ({
  activity,
  telemetry,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Configuration
  const totalSegments = 26;
  const currentPercentage = activity?.percent ?? telemetry?.healthScorePercentage ?? 78;
  const activeSegments = Math.round((currentPercentage / 100) * totalSegments);

  const startAngleDeg = 205; // starts on left lower
  const endAngleDeg = -25;   // ends on right lower
  const angleSpan = startAngleDeg - endAngleDeg; // 230 degrees span

  const cx = 160;
  const cy = 150;
  const rInner = 88;
  const rOuter = 118;

  // Generate segment paths
  const segments = Array.from({ length: totalSegments }).map((_, index) => {
    const fraction = index / (totalSegments - 1);
    const angleDeg = startAngleDeg - fraction * angleSpan;
    const angleRad = (angleDeg * Math.PI) / 180;

    const x1 = Number((cx + rInner * Math.cos(angleRad)).toFixed(2));
    const y1 = Number((cy - rInner * Math.sin(angleRad)).toFixed(2));
    const x2 = Number((cx + rOuter * Math.cos(angleRad)).toFixed(2));
    const y2 = Number((cy - rOuter * Math.sin(angleRad)).toFixed(2));

    const isActive = index < activeSegments;
    const isHovered = hoveredIndex === index;

    return {
      index,
      x1,
      y1,
      x2,
      y2,
      isActive,
      isHovered,
      angleDeg,
    };
  });

  const title = activity ? "Weekly Learning Activity" : telemetry?.periodLabel || "Weekly Learning Activity";
  const sublabel = activity ? "Target Completion" : telemetry?.label || "Weekly activity";
  const trajectoryDelta = activity
    ? `${activity.changeFromLastWeek} from last week`
    : telemetry?.weeklyDelta || "+4.5% from last week";

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#14161C] border border-white/[0.07] p-6 shadow-card-dark transition-all duration-300 hover:border-white/[0.12]">
      {/* Header */}
      <div className="flex items-center justify-between pb-2">
        <h3 className="text-base font-bold text-white tracking-tight">
          {title}
        </h3>
        <span className="text-xs font-semibold text-[#D2F800] bg-[#D2F800]/10 px-2.5 py-1 rounded-full">
          Live Telemetry
        </span>
      </div>

      {/* Segmented Arc Gauge Visual */}
      <div className="relative flex flex-col items-center justify-center -mt-2">
        <svg
          viewBox="0 0 320 220"
          className="w-full max-w-[320px] h-auto overflow-visible select-none"
        >
          {/* Render individual curved radial pill segments */}
          {segments.map((s) => (
            <line
              key={s.index}
              x1={s.x1}
              y1={s.y1}
              x2={s.x2}
              y2={s.y2}
              stroke={s.isActive ? "#D2F800" : "#222631"}
              strokeWidth={s.isHovered ? "9" : "8"}
              strokeLinecap="round"
              className="transition-all duration-300 cursor-pointer"
              style={{
                filter: s.isActive
                  ? "drop-shadow(0 0 4px rgba(210, 248, 0, 0.45))"
                  : "none",
              }}
              onMouseEnter={() => setHoveredIndex(s.index)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          ))}
        </svg>

        {/* Center Percentage Display inside the Arc */}
        <div className="absolute top-[100px] flex flex-col items-center text-center pointer-events-none">
          <div className="flex items-baseline justify-center">
            <span className="text-4xl lg:text-5xl font-black text-white tracking-tighter tabular-nums drop-shadow-sm">
              {currentPercentage}%
            </span>
          </div>
          <span className="text-xs font-semibold text-zinc-400 mt-0.5 tracking-tight">
            {sublabel}
          </span>
        </div>
      </div>

      {/* Bottom Sub-indicator */}
      <div className="flex items-center justify-between pt-1 border-t border-white/[0.05] text-xs">
        <span className="text-zinc-500 font-medium">Trajectory</span>
        <span className="text-[#D2F800] font-semibold flex items-center gap-1">
          <span>{trajectoryDelta}</span>
          <span>↗</span>
        </span>
      </div>
    </div>
  );
};
