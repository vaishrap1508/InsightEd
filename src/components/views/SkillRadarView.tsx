"use client";

import React, { useState } from "react";
import {
  Award,
  Zap,
  Target,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

interface SkillDimension {
  axis: string;
  currentScore: number;  // 0 - 100
  targetScore: number;   // 0 - 100
  levelLabel: string;
}

const skillAxes: SkillDimension[] = [
  { axis: "Algorithms & DS", currentScore: 94, targetScore: 90, levelLabel: "Mastery" },
  { axis: "Distributed Systems", currentScore: 78, targetScore: 92, levelLabel: "Proficient" },
  { axis: "System Design", currentScore: 74, targetScore: 90, levelLabel: "Intermediate" },
  { axis: "Database Internals", currentScore: 86, targetScore: 85, levelLabel: "Advanced" },
  { axis: "OS & Compilers", currentScore: 88, targetScore: 80, levelLabel: "Advanced" },
  { axis: "Cloud & DevSecOps", currentScore: 80, targetScore: 85, levelLabel: "Proficient" },
];

interface SkillRadarViewProps {
  isLightMode: boolean;
}

export const SkillRadarView: React.FC<SkillRadarViewProps> = ({
  isLightMode,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // SVG Radar Chart Mathematics
  const cx = 180;
  const cy = 180;
  const radius = 130;
  const numAxes = skillAxes.length;

  // Compute coordinates on regular polygon
  const getCoordinates = (index: number, score: number) => {
    const angle = (Math.PI * 2 / numAxes) * index - Math.PI / 2;
    const r = (score / 100) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  // Generate radar polygon paths
  const currentPolygonPoints = skillAxes
    .map((s, i) => {
      const { x, y } = getCoordinates(i, s.currentScore);
      return `${x},${y}`;
    })
    .join(" ");

  const targetPolygonPoints = skillAxes
    .map((s, i) => {
      const { x, y } = getCoordinates(i, s.targetScore);
      return `${x},${y}`;
    })
    .join(" ");

  // Grid concentric rings (20%, 40%, 60%, 80%, 100%)
  const rings = [0.2, 0.4, 0.6, 0.8, 1.0];

  return (
    <div className="flex flex-col gap-6 mt-6 animate-fade-in">
      {/* Top Banner */}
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
              Industry Gap Analysis
            </h2>
            <p
              className={`text-sm font-medium mt-1 ${
                isLightMode ? "text-[#5E6161]" : "text-zinc-400"
              }`}
            >
              Real-time competency mapping benchmarked directly against Tier-1 Engineering hiring standards.
            </p>
          </div>
        </div>

        {/* 3 Metric Pills */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Role Match Index</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-[#D2F800] tabular-nums">
                83%
              </span>
              <span className="text-xs font-bold text-emerald-400">+14% in 60d ↗</span>
            </div>
            <span className="text-[11px] text-zinc-400 mt-1 block">
              17% deficit in System Design & Concurrency
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Verified Credentials</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                className={`text-3xl font-extrabold tabular-nums ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                14
              </span>
              <span className="text-xs font-bold text-zinc-400">Badges</span>
            </div>
            <span className="text-[11px] text-zinc-400 mt-1 block">
              AWS Architect, LeetCode Guardian, CNCF Contributor
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Top Strength</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-[#5843E4] tabular-nums">
                94%
              </span>
              <span className="text-xs font-bold text-zinc-400">DSA & Algorithms</span>
            </div>
            <span className="text-[11px] text-zinc-400 mt-1 block">
              Top 2.4% on Global Competitive Platforms
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Radar Chart + Skill Gap Remediation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: SVG Radar Chart (7 cols) */}
        <div
          className={`lg:col-span-7 rounded-[28px] p-6 lg:p-8 border shadow-card-dark flex flex-col items-center justify-between ${
            isLightMode
              ? "bg-white border-[#E1E8E6]"
              : "bg-[#14161C] border-white/[0.07]"
          }`}
        >
          <div className="w-full flex items-center justify-between pb-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#D2F800]/10 flex items-center justify-center text-[#D2F800]">
                <Target className="w-4 h-4" />
              </div>
              <h3
                className={`text-base font-bold tracking-tight ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                Multi-Axis Competency Radar
              </h3>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 text-xs font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D2F800]" />
                <span className={isLightMode ? "text-zinc-700" : "text-zinc-300"}>
                  Your Score
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#5843E4]" />
                <span className="text-zinc-400">Tier-1 Benchmark</span>
              </div>
            </div>
          </div>

          {/* Radar Chart SVG */}
          <div className="relative py-4 select-none">
            <svg
              viewBox="0 0 360 360"
              className="w-full max-w-[340px] h-auto overflow-visible"
            >
              {/* Concentric Polygons */}
              {rings.map((ring, idx) => {
                const points = skillAxes
                  .map((_, i) => {
                    const angle = (Math.PI * 2 / numAxes) * i - Math.PI / 2;
                    const r = radius * ring;
                    return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
                  })
                  .join(" ");
                return (
                  <polygon
                    key={idx}
                    points={points}
                    fill="none"
                    stroke={isLightMode ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)"}
                    strokeWidth="1"
                    strokeDasharray={idx === rings.length - 1 ? undefined : "3 3"}
                  />
                );
              })}

              {/* Axis spokes radiating from center */}
              {skillAxes.map((_, i) => {
                const angle = (Math.PI * 2 / numAxes) * i - Math.PI / 2;
                const x2 = cx + radius * Math.cos(angle);
                const y2 = cy + radius * Math.sin(angle);
                return (
                  <line
                    key={i}
                    x1={cx}
                    y1={cy}
                    x2={x2}
                    y2={y2}
                    stroke={isLightMode ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.1)"}
                    strokeWidth="1"
                  />
                );
              })}

              {/* Target Benchmark Polygon */}
              <polygon
                points={targetPolygonPoints}
                fill="rgba(88, 67, 228, 0.12)"
                stroke="#5843E4"
                strokeWidth="2"
                strokeDasharray="4 4"
              />

              {/* Current Student Score Polygon */}
              <polygon
                points={currentPolygonPoints}
                fill="rgba(210, 248, 0, 0.22)"
                stroke="#D2F800"
                strokeWidth="2.5"
                className="transition-all duration-300"
              />

              {/* Interactive Nodes */}
              {skillAxes.map((s, i) => {
                const { x, y } = getCoordinates(i, s.currentScore);
                const isHovered = hoveredIndex === i;

                return (
                  <g key={i}>
                    <circle
                      cx={x}
                      cy={y}
                      r={isHovered ? "7" : "5"}
                      fill="#D2F800"
                      stroke="#0D0F13"
                      strokeWidth="2"
                      className="cursor-pointer transition-all duration-200"
                      onMouseEnter={() => setHoveredIndex(i)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    />
                  </g>
                );
              })}

              {/* Labels on perimeter */}
              {skillAxes.map((s, i) => {
                const angle = (Math.PI * 2 / numAxes) * i - Math.PI / 2;
                const labelRadius = radius + 26;
                const lx = cx + labelRadius * Math.cos(angle);
                const ly = cy + labelRadius * Math.sin(angle);

                return (
                  <text
                    key={i}
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={`text-[11px] font-bold ${
                      isLightMode ? "fill-zinc-800" : "fill-zinc-300"
                    }`}
                  >
                    {s.axis}
                  </text>
                );
              })}
            </svg>
          </div>

          <span className="text-xs text-zinc-500 font-medium">
            Hover over nodes to inspect specific delta scores
          </span>
        </div>

        {/* Right: Skill Gap Remediation & Action Projects (5 cols) */}
        <div
          className={`lg:col-span-5 rounded-[28px] p-6 lg:p-8 border shadow-card-dark flex flex-col justify-between ${
            isLightMode
              ? "bg-white border-[#E1E8E6]"
              : "bg-[#14161C] border-white/[0.07]"
          }`}
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3
                    className={`text-base font-bold tracking-tight ${
                      isLightMode ? "text-[#010101]" : "text-white"
                    }`}
                  >
                    Target Gap Remediation
                  </h3>
                  <span className="text-xs text-zinc-500">
                    AI Recommended Projects to Close Gaps
                  </span>
                </div>
              </div>
            </div>

            {/* Gap Action Cards */}
            <div className="flex flex-col gap-3 mt-4">
              <div
                className={`p-4 rounded-2xl border transition-all ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.05]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Gap: System Design (-16%)
                  </span>
                  <span className="text-xs font-bold text-[#D2F800] bg-[#D2F800]/10 px-2 py-0.5 rounded">
                    +12% Match
                  </span>
                </div>
                <h4
                  className={`text-sm font-bold mt-1.5 ${
                    isLightMode ? "text-[#010101]" : "text-white"
                  }`}
                >
                  Build Raft Consensus Protocol in Go
                </h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Implement leader election, log replication, and client failover. Solves the core distributed systems hiring rubric.
                </p>
                <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/[0.05] text-xs font-semibold">
                  <span className="text-zinc-500">Est. 2 weeks</span>
                  <button className="text-[#D2F800] flex items-center gap-1 hover:underline">
                    <span>Start Blueprint</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div
                className={`p-4 rounded-2xl border transition-all ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.05]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
                    Gap: Cloud & DevSecOps (-5%)
                  </span>
                  <span className="text-xs font-bold text-[#D2F800] bg-[#D2F800]/10 px-2 py-0.5 rounded">
                    +6% Match
                  </span>
                </div>
                <h4
                  className={`text-sm font-bold mt-1.5 ${
                    isLightMode ? "text-[#010101]" : "text-white"
                  }`}
                >
                  Deploy High-Availability Kubernetes Cluster
                </h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Configure Helm charts, Istio Service Mesh, and Prometheus latency dashboards.
                </p>
                <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/[0.05] text-xs font-semibold">
                  <span className="text-zinc-500">Est. 5 days</span>
                  <button className="text-[#D2F800] flex items-center gap-1 hover:underline">
                    <span>Start Blueprint</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
