"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getSkillRadar } from "@/lib/api/career";
import { SkillRadarResponse } from "@/types/student";
import {
  Zap,
  Target,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface SkillRadarViewProps {
  isLightMode: boolean;
}

interface SkillBlueprint {
  title: string;
  suggestion: string;
  duration: string;
  url: string;
}

const SKILL_BLUEPRINTS: Record<string, SkillBlueprint> = {
  sql: {
    title: "Master Joins, Window Functions & Query Tuning",
    suggestion:
      "Practice aggregations, CTEs, and window functions across multi-table analytical queries.",
    duration: "Est. 1 week",
    url: "https://sqlbolt.com/",
  },
  python: {
    title: "Build Data & Automation Scripts in Python",
    suggestion:
      "Write modular scripts using pandas, comprehensions, and standard library tooling.",
    duration: "Est. 1 week",
    url: "https://www.kaggle.com/learn/python",
  },
  excel: {
    title: "Pivot Tables, Lookups & KPI Workbooks",
    suggestion:
      "Create automated reporting templates using XLOOKUP, pivot charts, and conditional rules.",
    duration: "Est. 4 days",
    url: "https://support.microsoft.com/en-us/excel",
  },
  statistics: {
    title: "Applied Hypothesis Testing & Distributions",
    suggestion:
      "Review p-values, confidence intervals, A/B testing, and regression assumptions.",
    duration: "Est. 1 week",
    url: "https://www.khanacademy.org/math/statistics-probability",
  },
  "power bi": {
    title: "Interactive DAX Dashboards in Power BI",
    suggestion:
      "Model star schemas, write DAX measures, and publish interactive executive dashboards.",
    duration: "Est. 5 days",
    url: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi",
  },
  "machine learning": {
    title: "End-to-End Scikit-learn Pipelines",
    suggestion:
      "Build cross-validated classification and regression pipelines with feature engineering.",
    duration: "Est. 2 weeks",
    url: "https://www.kaggle.com/learn/intro-to-machine-learning",
  },
  "deep learning": {
    title: "Train Neural Networks with PyTorch",
    suggestion:
      "Implement CNNs and sequence models with regularization, validation, and model export.",
    duration: "Est. 2 weeks",
    url: "https://pytorch.org/tutorials/beginner/basics/intro.html",
  },
  docker: {
    title: "Containerize Apps & Multi-Stage Builds",
    suggestion:
      "Write slim Dockerfiles, configure health checks, and orchestrate local stacks with Compose.",
    duration: "Est. 4 days",
    url: "https://docs.docker.com/get-started/",
  },
  javascript: {
    title: "Modern Async JavaScript & Browser APIs",
    suggestion:
      "Strengthen closures, promises/async-await, event loop mastery, and DOM state patterns.",
    duration: "Est. 1 week",
    url: "https://javascript.info/",
  },
  react: {
    title: "Component Architecture & Hooks Deep Dive",
    suggestion:
      "Build accessible multi-view UIs with custom hooks, memoization, and server/client data flow.",
    duration: "Est. 1 week",
    url: "https://react.dev/learn",
  },
  "node.js": {
    title: "Build Scalable Node.js Services",
    suggestion:
      "Design Express/Fastify APIs with middleware validation, streams, and structured logging.",
    duration: "Est. 1 week",
    url: "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs",
  },
  git: {
    title: "Branching Workflows & Interactive Rebase",
    suggestion:
      "Practice clean commit histories, conflict resolution, and pull-request code reviews.",
    duration: "Est. 2 days",
    url: "https://learngitbranching.js.org/",
  },
  java: {
    title: "Java Collections, Concurrency & Spring Boot",
    suggestion:
      "Implement REST controllers, JPA repositories, and multithreaded service patterns.",
    duration: "Est. 2 weeks",
    url: "https://dev.java/learn/",
  },
  "rest api": {
    title: "RESTful Design, Auth & OpenAPI Specs",
    suggestion:
      "Build versioned HTTP endpoints with status codes, pagination, rate limits, and JWT auth.",
    duration: "Est. 5 days",
    url: "https://roadmap.sh/api-design",
  },
  aws: {
    title: "Deploy Workloads on AWS Core Services",
    suggestion:
      "Practice IAM least privilege, S3 static/data buckets, EC2/ECS, and RDS networking.",
    duration: "Est. 10 days",
    url: "https://explore.skillbuilder.aws/learn",
  },
  kubernetes: {
    title: "Deploy & Scale Pods with Kubernetes",
    suggestion:
      "Configure Deployments, Services, Ingress, ConfigMaps, and readiness probes.",
    duration: "Est. 1 week",
    url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
  },
  linux: {
    title: "Linux Shell, Processes & Systemd Diagnostics",
    suggestion:
      "Practice permissions, networking tools, bash automation, and service troubleshooting.",
    duration: "Est. 5 days",
    url: "https://linuxjourney.com/",
  },
  "ci/cd": {
    title: "Automate Testing & Deploy Pipelines",
    suggestion:
      "Create GitHub Actions workflows for lint, test, container builds, and staged deploys.",
    duration: "Est. 3 days",
    url: "https://docs.github.com/en/actions/learn-github-actions",
  },
  networking: {
    title: "TCP/IP, DNS, TLS & Packet Analysis",
    suggestion:
      "Analyze HTTP/TLS handshakes, subnetting, and firewall rules with Wireshark/tcpdump.",
    duration: "Est. 1 week",
    url: "https://roadmap.sh/cyber-security",
  },
  security: {
    title: "OWASP Top 10 & Threat Detection Labs",
    suggestion:
      "Audit web authentication flaws, injection vectors, and SIEM alert triage.",
    duration: "Est. 2 weeks",
    url: "https://portswigger.net/web-security",
  },
  typescript: {
    title: "Type-Safe APIs & Generics in TypeScript",
    suggestion:
      "Eliminate runtime bugs using strict interfaces, discriminated unions, and utility types.",
    duration: "Est. 4 days",
    url: "https://www.typescriptlang.org/docs/handbook/intro.html",
  },
  html: {
    title: "Semantic HTML5 & WCAG Accessibility",
    suggestion:
      "Structure landmark regions, keyboard navigation, and accessible forms.",
    duration: "Est. 2 days",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content",
  },
  css: {
    title: "Responsive Grid, Flexbox & Modern Layouts",
    suggestion:
      "Build responsive multi-breakpoint layouts cleanly using CSS Grid and utility classes.",
    duration: "Est. 3 days",
    url: "https://web.dev/learn/css/",
  },
  "react native": {
    title: "Cross-Platform Mobile UI in React Native",
    suggestion:
      "Build navigation stacks, offline storage, and native device APIs with Expo.",
    duration: "Est. 10 days",
    url: "https://reactnative.dev/docs/tutorial",
  },
  flutter: {
    title: "Stateful Widgets & Dart App Architecture",
    suggestion:
      "Create responsive Flutter screens wired to REST backends and local persistence.",
    duration: "Est. 10 days",
    url: "https://docs.flutter.dev/learn/pathway",
  },
  spark: {
    title: "Distributed Transformations with PySpark",
    suggestion:
      "Process partitioned datasets with Spark DataFrames, joins, and Parquet optimization.",
    duration: "Est. 1 week",
    url: "https://spark.apache.org/docs/latest/quick-start.html",
  },
  testing: {
    title: "Automated Unit & E2E Test Suites",
    suggestion:
      "Write deterministic unit tests and Playwright end-to-end checks into CI pipelines.",
    duration: "Est. 5 days",
    url: "https://playwright.dev/docs/intro",
  },
  figma: {
    title: "Auto-Layout Components & Design Systems",
    suggestion:
      "Build reusable Figma token libraries and interactive clickable prototypes.",
    duration: "Est. 4 days",
    url: "https://help.figma.com/hc/en-us/sections/4405269443991-Figma-for-beginners",
  },
  "ui/ux": {
    title: "User Flows, Wireframes & Usability Audits",
    suggestion:
      "Apply visual hierarchy, heuristics evaluation, and task-completion testing.",
    duration: "Est. 1 week",
    url: "https://www.nngroup.com/articles/ten-usability-heuristics/",
  },
  prototyping: {
    title: "Interactive Prototypes & Micro-Interactions",
    suggestion:
      "Connect multi-screen transitions and collect structured user feedback.",
    duration: "Est. 3 days",
    url: "https://help.figma.com/hc/en-us/articles/360040314193-Guide-to-prototyping-in-Figma",
  },
};

function getBlueprintForSkill(skillName: string): SkillBlueprint {
  const key = skillName.trim().toLowerCase();
  return (
    SKILL_BLUEPRINTS[key] ?? {
      title: `Build a Focused ${skillName} Project`,
      suggestion: `Practice core ${skillName} concepts through hands-on exercises and add a measurable project to your resume.`,
      duration: "Est. 1 week",
      url: `https://roadmap.sh/`,
    }
  );
}

export const SkillRadarView: React.FC<SkillRadarViewProps> = ({
  isLightMode,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [radarData, setRadarData] = useState<SkillRadarResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getSkillRadar()
      .then((data) => {
        if (active) setRadarData(data);
      })
      .catch(() => {
        if (active) setRadarData(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const axes = radarData?.axes ?? [];
  const gaps = radarData?.gaps ?? [];
  const hasSkills = radarData?.has_skills ?? false;
  const targetRoleTitle = radarData?.target_role?.title ?? "Target Role";

  // SVG Radar Chart Mathematics
  const cx = 180;
  const cy = 180;
  const radius = 122;
  const numAxes = Math.max(axes.length, 3);

  const getCoordinates = (index: number, score: number) => {
    const angle = ((Math.PI * 2) / numAxes) * index - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, score)) / 100) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const currentPolygonPoints =
    axes.length >= 3
      ? axes
          .map((s, i) => {
            const { x, y } = getCoordinates(i, s.current_level);
            return `${x},${y}`;
          })
          .join(" ")
      : "";

  const targetPolygonPoints =
    axes.length >= 3
      ? axes
          .map((s, i) => {
            const { x, y } = getCoordinates(i, s.required_level);
            return `${x},${y}`;
          })
          .join(" ")
      : "";

  const rings = [0.2, 0.4, 0.6, 0.8, 1.0];

  const metCount = axes.filter((a) => a.current_level >= a.required_level).length;
  const topStrength =
    axes.length > 0
      ? [...axes].sort((a, b) => b.current_level - a.current_level)[0]
      : null;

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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/[0.06]">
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
              Competency radar benchmarked against required proficiency for{" "}
              <span className="text-[#D2F800] font-semibold">{targetRoleTitle}</span>.
            </p>
          </div>
          <Link
            href="/dashboard/settings"
            className="self-start md:self-auto px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-zinc-200 transition-colors"
          >
            Change Target Role
          </Link>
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
                {radarData ? `${Math.round(radarData.role_match_pct)}%` : "--"}
              </span>
              <span className="text-xs font-bold text-zinc-400 truncate">
                {targetRoleTitle}
              </span>
            </div>
            <span className="text-[11px] text-zinc-400 mt-1 block">
              {radarData?.coverage_pct !== undefined
                ? `${Math.round(radarData.coverage_pct)}% weighted skill coverage`
                : "Upload a resume to compute match"}
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6]"
                : "bg-[#1A1D24] border-white/[0.05]"
            }`}
          >
            <span className="text-xs text-zinc-500 font-medium">Role Benchmarks Met</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                className={`text-3xl font-extrabold tabular-nums ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                {axes.length > 0 ? `${metCount}/${axes.length}` : "--"}
              </span>
              <span className="text-xs font-bold text-zinc-400">Skills</span>
            </div>
            <span className="text-[11px] text-zinc-400 mt-1 block">
              {gaps.length > 0
                ? `${gaps.length} skill gap${gaps.length === 1 ? "" : "s"} identified`
                : hasSkills
                ? "All target role skills satisfied"
                : "No extracted skills yet"}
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
                {topStrength && topStrength.current_level > 0
                  ? `${topStrength.current_level}%`
                  : "--"}
              </span>
              <span className="text-xs font-bold text-zinc-400 truncate">
                {topStrength && topStrength.current_level > 0
                  ? topStrength.skill
                  : "Awaiting skills"}
              </span>
            </div>
            <span className="text-[11px] text-zinc-400 mt-1 block">
              {hasSkills
                ? "Derived from resume proficiency extraction"
                : "Upload a PDF in Placement & Career Hub"}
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
          <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/[0.06]">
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
                  Your Level
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#5843E4]" />
                <span className="text-zinc-400">Required Level</span>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="w-[300px] h-[300px] rounded-full bg-white/[0.04] animate-pulse my-8" />
          ) : axes.length < 3 ? (
            <div className="py-16 text-center text-xs text-zinc-400">
              No skill radar axes available yet. Select a target role in Settings or upload a resume.
            </div>
          ) : (
            <div className="relative py-4 select-none w-full flex flex-col items-center">
              <svg
                viewBox="0 0 360 360"
                className="w-full max-w-[360px] h-auto overflow-visible"
              >
                {/* Concentric Polygons */}
                {rings.map((ring, idx) => {
                  const points = axes
                    .map((_, i) => {
                      const angle = ((Math.PI * 2) / numAxes) * i - Math.PI / 2;
                      const r = radius * ring;
                      return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
                    })
                    .join(" ");
                  return (
                    <polygon
                      key={idx}
                      points={points}
                      fill="none"
                      stroke={
                        isLightMode ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)"
                      }
                      strokeWidth="1"
                      strokeDasharray={idx === rings.length - 1 ? undefined : "3 3"}
                    />
                  );
                })}

                {/* Axis spokes */}
                {axes.map((_, i) => {
                  const angle = ((Math.PI * 2) / numAxes) * i - Math.PI / 2;
                  const x2 = cx + radius * Math.cos(angle);
                  const y2 = cy + radius * Math.sin(angle);
                  return (
                    <line
                      key={i}
                      x1={cx}
                      y1={cy}
                      x2={x2}
                      y2={y2}
                      stroke={
                        isLightMode ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.1)"
                      }
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Required Benchmark Polygon */}
                <polygon
                  points={targetPolygonPoints}
                  fill="rgba(88, 67, 228, 0.14)"
                  stroke="#5843E4"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />

                {/* Student Level Polygon */}
                <polygon
                  points={currentPolygonPoints}
                  fill="rgba(210, 248, 0, 0.22)"
                  stroke="#D2F800"
                  strokeWidth="2.5"
                  className="transition-all duration-300"
                />

                {/* Required level vertices */}
                {axes.map((s, i) => {
                  const { x, y } = getCoordinates(i, s.required_level);
                  return (
                    <circle
                      key={`req-${s.skill_id}`}
                      cx={x}
                      cy={y}
                      r="3.5"
                      fill="#5843E4"
                      stroke="#0D0F13"
                      strokeWidth="1.5"
                    />
                  );
                })}

                {/* Student interactive vertices */}
                {axes.map((s, i) => {
                  const { x, y } = getCoordinates(i, s.current_level);
                  const isHovered = hoveredIndex === i;

                  return (
                    <circle
                      key={`cur-${s.skill_id}`}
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
                  );
                })}

                {/* Labels on perimeter */}
                {axes.map((s, i) => {
                  const angle = ((Math.PI * 2) / numAxes) * i - Math.PI / 2;
                  const labelRadius = radius + 28;
                  const lx = cx + labelRadius * Math.cos(angle);
                  const ly = cy + labelRadius * Math.sin(angle);

                  return (
                    <text
                      key={s.skill_id}
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={`text-[11px] font-bold ${
                        isLightMode ? "fill-zinc-800" : "fill-zinc-300"
                      }`}
                    >
                      {s.skill}
                    </text>
                  );
                })}
              </svg>

              {/* Axis score pills for instant readability */}
              <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                {axes.map((a, i) => (
                  <div
                    key={a.skill_id}
                    onMouseEnter={() => setHoveredIndex(i)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    className={`px-3 py-2 rounded-xl border text-[11px] flex items-center justify-between transition-colors ${
                      hoveredIndex === i
                        ? "border-[#D2F800]/60 bg-[#D2F800]/[0.06]"
                        : isLightMode
                        ? "bg-[#F7FAF9] border-[#E1E8E6]"
                        : "bg-[#1A1D24] border-white/[0.05]"
                    }`}
                  >
                    <span className="font-semibold text-zinc-300 truncate pr-1">
                      {a.skill}
                    </span>
                    <span className="font-bold tabular-nums shrink-0">
                      <span className="text-[#D2F800]">{a.current_level}</span>
                      <span className="text-zinc-500">/{a.required_level}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <span className="text-xs text-zinc-500 font-medium mt-2">
            {hoveredIndex !== null && axes[hoveredIndex]
              ? `${axes[hoveredIndex].skill}: You ${axes[hoveredIndex].current_level}% vs Required ${axes[hoveredIndex].required_level}%`
              : "Hover over nodes or cards to compare against role requirements"}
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
                    Missing Skills for {targetRoleTitle}
                  </span>
                </div>
              </div>
            </div>

            {!hasSkills && !radarData?.has_resume && (
              <div
                className={`mt-4 p-4 rounded-2xl border flex flex-col gap-2 ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.06]"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                  <AlertCircle className="w-4 h-4" />
                  <span>No resume skills extracted yet</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Upload your PDF resume in Career Hub so we can extract your real proficiencies and narrow down these gaps.
                </p>
                <Link
                  href="/dashboard/career"
                  className="text-xs font-bold text-[#D2F800] hover:underline self-start"
                >
                  Go to Career Hub &rarr;
                </Link>
              </div>
            )}

            {/* Gap Action Cards */}
            <div className="flex flex-col gap-3 mt-4">
              {gaps.length === 0 && hasSkills ? (
                <div
                  className={`p-5 rounded-2xl border text-center flex flex-col items-center gap-2 ${
                    isLightMode
                      ? "bg-[#F7FAF9] border-[#E1E8E6]"
                      : "bg-[#1A1D24] border-white/[0.05]"
                  }`}
                >
                  <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                  <h4
                    className={`text-sm font-bold ${
                      isLightMode ? "text-[#010101]" : "text-white"
                    }`}
                  >
                    Target Benchmarks Met
                  </h4>
                  <p className="text-xs text-zinc-400">
                    All required skills for {targetRoleTitle} meet or exceed the minimum proficiency benchmark.
                  </p>
                </div>
              ) : (
                gaps.map((gap) => {
                  const blueprint = getBlueprintForSkill(gap.skill);
                  return (
                    <div
                      key={gap.skill_id}
                      className={`p-4 rounded-2xl border transition-all ${
                        isLightMode
                          ? "bg-[#F7FAF9] border-[#E1E8E6]"
                          : "bg-[#1A1D24] border-white/[0.05]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                          Gap: {gap.skill} (-{gap.gap}%)
                        </span>
                        <span className="text-xs font-bold text-[#D2F800] bg-[#D2F800]/10 px-2 py-0.5 rounded tabular-nums">
                          Req {gap.required_level}%
                        </span>
                      </div>
                      <h4
                        className={`text-sm font-bold mt-1.5 ${
                          isLightMode ? "text-[#010101]" : "text-white"
                        }`}
                      >
                        {blueprint.title}
                      </h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                        {blueprint.suggestion}
                      </p>
                      <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/[0.05] text-xs font-semibold">
                        <span className="text-zinc-500">
                          {blueprint.duration} · Weight {gap.weight}
                        </span>
                        <a
                          href={blueprint.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#D2F800] flex items-center gap-1 hover:underline"
                        >
                          <span>Start Blueprint</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
