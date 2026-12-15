"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { StudentProfile } from "@/types/student";
import {
  PRIMARY_MODULES_CONFIG,
  BOTTOM_NAV_CONFIG,
} from "@/data/navigationConfig";
import {
  LayoutDashboard,
  GraduationCap,
  TrendingUp,
  Briefcase,
  BookOpenCheck,
  Bot,
  Layers,
  School,
  Settings,
  User,
  ChevronRight,
  Sparkles,
} from "lucide-react";

// Icon mapping dictionary
const ICON_MAP: Record<string, React.ElementType> = {
  LayoutDashboard,
  GraduationCap,
  TrendingUp,
  Briefcase,
  BookOpenCheck,
  Bot,
  Layers,
  School,
  Settings,
  User,
};

interface SidebarNavProps {
  activeTab: string;
  setActiveTab?: (tab: string) => void;
  isExpanded?: boolean;
  setIsExpanded?: (expanded: boolean | ((prev: boolean) => boolean)) => void;
  onOpenProfile: () => void;
  isLightMode?: boolean;
  profile?: StudentProfile;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  setActiveTab,
  isExpanded = false,
  onOpenProfile,
  isLightMode = false,
  profile,
}) => {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const studentName = profile?.name || "Aarav Sharma";
  const studentRoll = profile?.rollNo || "23E51A05D9";
  const initials = studentName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleInstantScrollToTop = () => {
    const html = document.documentElement;
    const prevScrollBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";

    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const mainContent = document.getElementById("main-content");
    if (mainContent) {
      mainContent.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      mainContent.scrollTop = 0;
    }

    requestAnimationFrame(() => {
      html.style.scrollBehavior = prevScrollBehavior;
    });
  };

  return (
    <aside
      className={`sticky top-6 self-start flex flex-col justify-between py-3.5 transition-all duration-300 ease-in-out select-none z-30 shrink-0 ${
        isExpanded ? "w-[240px] px-3.5" : "w-[76px] px-2.5 items-center"
      } ${
        isLightMode
          ? "bg-[#F0F4F8] border-r border-[#A1ACAC]/30 text-[#010101]"
          : "bg-[#0D0F13] border-r border-white/[0.06] text-white"
      }`}
    >
      {/* Top Header & Brand */}
      <div className="flex flex-col gap-3 w-full">
        {/* Logo and Collapse Toggle */}
        <div
          className={`flex items-center ${
            isExpanded ? "justify-between px-1" : "justify-center"
          }`}
        >
          {/* Logo Glyph with Link to Landing Page "/" */}
          <Link
            href="/"
            prefetch
            scroll={true}
            onClick={() => {
              if (pathname === "/") {
                handleInstantScrollToTop();
              }
            }}
            title="Go to home"
            aria-label="InsightED home"
            className="group relative flex items-center gap-3 transition-transform duration-200 ease-out hover:scale-[1.04] active:scale-[0.97] rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F800] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0F13]"
          >
            <div
              className={`flex items-center justify-center w-11 h-11 rounded-2xl transition-all duration-300 group-hover:scale-105 ${
                isLightMode
                  ? "bg-[#233E42] text-[#D2F800] shadow-sm group-hover:border group-hover:border-[#233E42] group-hover:shadow-[0_0_15px_rgba(35,62,66,0.3)]"
                  : "bg-gradient-to-br from-white/10 to-white/5 border border-white/10 group-hover:border-[#D2F800]/70 group-hover:shadow-[0_0_18px_rgba(210,248,0,0.35)]"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${
                  isLightMode ? "text-[#D2F800]" : "text-[#D2F800]"
                }`}
                aria-hidden="true"
              >
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
            </div>

            {isExpanded && (
              <div className="text-left animate-in fade-in duration-200">
                <span className="font-extrabold text-base tracking-tight block text-white group-hover:text-[#D2F800] transition-colors">
                  InsightED
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#D2F800] block">
                  Student OS
                </span>
              </div>
            )}

            {!isExpanded && (
              <span className="absolute left-[64px] px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-white text-xs whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl">
                Go to home
              </span>
            )}
          </Link>
        </div>

        {/* Primary Navigation Modules */}
        <nav className="flex flex-col gap-1 w-full" aria-label="Modules navigation">
          {PRIMARY_MODULES_CONFIG.map((module) => {
            const Icon = ICON_MAP[module.iconName] || Layers;
            const isActive = activeTab === module.id;
            const href = module.id === "dashboard" ? "/dashboard" : `/dashboard/${module.id}`;

            return (
              <div key={module.id} className="relative group">
                <Link
                  id={`nav-${module.id}`}
                  href={href}
                  prefetch
                  scroll={true}
                  onClick={() => {
                    setActiveTab?.(module.id);
                    if (pathname === href) {
                      handleInstantScrollToTop();
                    }
                  }}
                  className={`relative w-full flex items-center rounded-2xl transition-transform duration-200 ease-out hover:scale-[1.04] active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F800] ${
                    isExpanded
                      ? "px-3 py-2 gap-2.5 text-left"
                      : "justify-center w-10 h-10 mx-auto"
                  } ${
                    !isActive
                      ? isLightMode
                        ? "text-zinc-600 hover:text-black hover:bg-black/[0.05]"
                        : "text-zinc-400 hover:text-white hover:bg-white/[0.06]"
                      : ""
                  }`}
                  title={!isExpanded ? module.label : undefined}
                >
                  {/* Sliding Animated Active Highlight with Framer Motion layoutId */}
                  {isActive && (
                    <motion.div
                      layoutId={shouldReduceMotion ? undefined : "sidebarActivePill"}
                      className={`absolute inset-0 rounded-2xl ${
                        isLightMode
                          ? "bg-[#233E42] shadow-sm"
                          : "bg-[#D2F800] shadow-[0_0_20px_-2px_rgba(210,248,0,0.4)]"
                      }`}
                      transition={{
                        type: "spring",
                        stiffness: 450,
                        damping: 35,
                      }}
                    />
                  )}

                  <Icon
                    className={`relative z-10 shrink-0 ${
                      isActive
                        ? isLightMode
                          ? "text-white stroke-[2.4]"
                          : "text-black stroke-[2.4]"
                        : "stroke-[1.8]"
                    } w-4.5 h-4.5`}
                  />

                  {isExpanded && (
                    <div className="relative z-10 flex-1 min-w-0 flex items-center justify-between">
                      <span
                        className={`text-xs font-semibold truncate ${
                          isActive
                            ? isLightMode
                              ? "text-white"
                              : "text-black font-bold"
                            : ""
                        }`}
                      >
                        {module.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-md font-mono ${
                            isActive
                              ? isLightMode
                                ? "bg-white/20 text-white"
                                : "bg-black/15 text-black font-semibold"
                              : isLightMode
                              ? "bg-black/5 text-zinc-500"
                              : "bg-white/[0.06] text-zinc-400"
                          }`}
                        >
                          {module.subPages.length}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Tooltip for Collapsed Mode */}
                  {!isExpanded && (
                    <div className="absolute left-[70px] px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-2xl flex items-center gap-2">
                      <span className="font-semibold">{module.label}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">
                        {module.subPages.length} pages
                      </span>
                    </div>
                  )}
                </Link>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions: Settings & Profile */}
      <div
        className={`w-full pt-3 mt-3 border-t flex flex-col gap-1 ${
          isLightMode ? "border-[#A1ACAC]/20" : "border-white/[0.06]"
        }`}
      >
        {/* Settings Link */}
        <div className="relative group">
          <Link
            id="nav-settings"
            href="/dashboard/settings"
            prefetch
            scroll={true}
            onClick={() => {
              setActiveTab?.("settings");
              if (pathname === "/dashboard/settings") {
                handleInstantScrollToTop();
              }
            }}
            className={`relative w-full flex items-center rounded-xl transition-transform duration-200 ease-out hover:scale-[1.04] active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F800] ${
              isExpanded
                ? "px-3 py-2 gap-3 text-left"
                : "justify-center w-10 h-10 mx-auto"
            } ${
              activeTab !== "settings"
                ? isLightMode
                  ? "text-zinc-500 hover:text-black hover:bg-black/[0.04]"
                  : "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04]"
                : ""
            }`}
            title="Settings"
          >
            {activeTab === "settings" && (
              <motion.div
                layoutId={shouldReduceMotion ? undefined : "sidebarActivePill"}
                className={`absolute inset-0 rounded-xl ${
                  isLightMode
                    ? "bg-[#233E42] text-white shadow-sm"
                    : "bg-[#D2F800] text-black shadow-[0_0_20px_-2px_rgba(210,248,0,0.4)]"
                }`}
                transition={{
                  type: "spring",
                  stiffness: 450,
                  damping: 35,
                }}
              />
            )}

            <Settings
              className={`relative z-10 w-4 h-4 stroke-[1.8] group-hover:rotate-45 transition-transform duration-300 shrink-0 ${
                activeTab === "settings"
                  ? isLightMode
                    ? "text-white"
                    : "text-black"
                  : ""
              }`}
            />
            {isExpanded && (
              <span
                className={`relative z-10 text-xs font-medium tracking-tight ${
                  activeTab === "settings"
                    ? isLightMode
                      ? "text-white font-bold"
                      : "text-black font-bold"
                    : ""
                }`}
              >
                Settings
              </span>
            )}

            {!isExpanded && (
              <span className="absolute left-[64px] px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-white text-xs whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50">
                Settings
              </span>
            )}
          </Link>
        </div>

        {/* Profile Button */}
        <div className="relative group">
          <button
            id="nav-profile"
            onClick={onOpenProfile}
            type="button"
            className={`w-full flex items-center rounded-xl transition-transform duration-200 ease-out hover:scale-[1.04] active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F800] ${
              isExpanded
                ? "px-3 py-2 gap-2.5 text-left"
                : "justify-center w-10 h-10 mx-auto"
            } ${
              isLightMode
                ? "text-zinc-500 hover:text-black hover:bg-black/[0.04]"
                : "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04]"
            }`}
            title={`${studentName} (Profile)`}
          >
            {/* Micro Avatar with status dot */}
            <div className="relative shrink-0">
              <div className="w-5 h-5 rounded-full overflow-hidden border border-white/20 bg-zinc-700 flex items-center justify-center">
                <span className="text-[10px] font-bold text-white">{initials}</span>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 ring-1 ring-zinc-900" />
            </div>

            {isExpanded && (
              <div className="flex-1 min-w-0 flex items-center justify-between">
                <div className="truncate">
                  <span className="text-xs font-medium text-zinc-300 block truncate">
                    {studentName}
                  </span>
                  <span className="text-[10px] text-zinc-500 block truncate">
                    {studentRoll}
                  </span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
              </div>
            )}

            {!isExpanded && (
              <span className="absolute left-[64px] px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-white text-xs whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50">
                {studentName} (Profile)
              </span>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};
