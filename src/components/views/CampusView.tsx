"use client";

import React, { useState } from "react";
import {
  School,
  Megaphone,
  PartyPopper,
  Users2,
  Wrench,
  Presentation,
  Briefcase,
  Trophy,
  Newspaper,
  Calendar,
  MapPin,
  Clock,
  ArrowRight,
  ExternalLink,
  Sparkles,
} from "lucide-react";

interface CampusViewProps {
  isLightMode: boolean;
  activeSubPageId?: string;
  onSelectSubPage?: (id: string) => void;
}

export const CampusView: React.FC<CampusViewProps> = ({
  isLightMode,
  activeSubPageId = "announcements",
}) => {
  const [selectedTag, setSelectedTag] = useState("all");

  const announcements = [
    {
      id: "ann-1",
      title: "End-Semester Examination Time Table & Seating Chart Released",
      source: "Office of the Controller of Examinations",
      date: "2 hours ago",
      tag: "Urgent",
      priority: "high",
    },
    {
      id: "ann-2",
      title: "Google Cloud Career Readiness Program: Free Voucher Applications Open",
      source: "Dept of Computer Science",
      date: "Yesterday",
      tag: "Academic",
      priority: "normal",
    },
    {
      id: "ann-3",
      title: "Annual Technosphere 2025 Cultural & Tech Fest Dates Announced (May 14-16)",
      source: "Student Affairs Council",
      date: "3 days ago",
      tag: "Campus Life",
      priority: "normal",
    },
  ];

  const upcomingDrives = [
    {
      id: "drv-1",
      company: "Microsoft IDC",
      role: "Software Engineering Intern (Summer 2025)",
      ctc: "₹1.5 Lakhs / month stipend",
      date: "May 4, 2025",
      criteria: "CGPA ≥ 8.5 • 0 Backlogs",
      status: "Eligible (Registered)",
    },
    {
      id: "drv-2",
      company: "Adobe Systems",
      role: "Product Engineer / SDE-1",
      ctc: "₹34.5 LPA",
      date: "May 10, 2025",
      criteria: "CGPA ≥ 8.0 • DSA Test",
      status: "Eligible",
    },
  ];

  const hackathons = [
    {
      id: "hack-1",
      name: "Decentralized AI & Web3 Sprint 2025",
      organizer: "ACM Student Chapter",
      prize: "₹12,00,000 INR",
      dates: "April 29 - May 1",
      teamSize: "2 - 4 Members",
      badge: "National Level",
    },
    {
      id: "hack-2",
      name: "Smart Campus Sustainability Hack",
      organizer: "Incubation & Innovation Cell",
      prize: "₹4,00,000 INR + Seed Grant",
      dates: "May 8 - 9",
      teamSize: "Solo or Duo",
      badge: "Campus Special",
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner: Hackathon Spotlight */}
      <div
        className={`p-6 sm:p-8 rounded-[32px] border relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
          isLightMode
            ? "bg-gradient-to-r from-[#D2DDD4]/60 to-[#F0F4F8] border-[#A1ACAC]/30 text-[#010101]"
            : "bg-gradient-to-r from-[#191C26] via-[#14161F] to-[#12131A] border-white/10 text-white"
        }`}
      >
        <div className="space-y-2 max-w-xl">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Decentralized AI & Student Innovation Sprint 2025
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            48-hour competitive sprint sponsored by NVIDIA, Polygon, and Microsoft. Compete with 120+ university teams for ₹12,00,000 in bounties and direct mentor interviews.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <button className="px-5 py-3 rounded-2xl bg-[#D2F800] text-black font-extrabold text-xs shadow-[0_0_25px_-4px_rgba(210,248,0,0.4)] hover:bg-[#bce000] transition-all">
            Register Kevin&apos;s Team
          </button>
        </div>
      </div>

      {/* Two Column Grid: Announcements & Placement Drives */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Official Campus Bulletins (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div
            className={`p-6 sm:p-7 rounded-[32px] border transition-all ${
              isLightMode
                ? "bg-[#F0F4F8] border-[#A1ACAC]/30 shadow-sm"
                : "bg-[#14161C] border-white/5 shadow-2xl"
            }`}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#D2F800]" />
                Live Campus Announcements
              </h3>
              <span className="text-xs text-zinc-400 font-medium">3 New Today</span>
            </div>

            <div className="space-y-3">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isLightMode
                      ? "bg-white border-[#A1ACAC]/20 hover:border-[#233E42]/40"
                      : "bg-[#0E1015] border-white/[0.04] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <span className="text-sm font-bold text-zinc-200">{item.title}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        item.priority === "high"
                          ? "bg-rose-500/20 text-rose-400"
                          : "bg-white/10 text-zinc-300"
                      }`}
                    >
                      {item.tag}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>{item.source}</span>
                    <span className="font-mono text-[11px] text-zinc-500">{item.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: On-Campus Placement Drives (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div
            className={`p-6 sm:p-7 rounded-[32px] border transition-all ${
              isLightMode
                ? "bg-[#F0F4F8] border-[#A1ACAC]/30 shadow-sm"
                : "bg-[#14161C] border-white/5 shadow-2xl"
            }`}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#8B7CFF]" />
                Upcoming Placement Drives
              </h3>
            </div>

            <div className="space-y-3.5">
              {upcomingDrives.map((drv) => (
                <div
                  key={drv.id}
                  className={`p-4 rounded-2xl border ${
                    isLightMode
                      ? "bg-white border-[#A1ACAC]/20"
                      : "bg-[#0E1015] border-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-extrabold text-white">{drv.company}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
                      {drv.status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 font-medium">{drv.role}</p>
                  <p className="text-xs text-[#D2F800] font-mono mt-1 font-semibold">{drv.ctc}</p>
                  <div className="flex items-center justify-between text-xs text-zinc-400 mt-2.5 pt-2 border-t border-white/[0.04]">
                    <span>Date: {drv.date}</span>
                    <span className="text-[11px] text-zinc-500">{drv.criteria}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
