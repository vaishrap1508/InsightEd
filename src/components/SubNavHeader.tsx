"use client";

import React from "react";
import { PrimaryModuleConfig } from "@/types/navigation";
import {
  ChevronRight,
} from "lucide-react";

interface SubNavHeaderProps {
  module: PrimaryModuleConfig;
  activeSubPageId: string;
  onSelectSubPage: (subPageId: string) => void;
  onToggleMegaNav?: () => void;
  isMegaNavOpen?: boolean;
  isLightMode: boolean;
}

export const SubNavHeader: React.FC<SubNavHeaderProps> = ({
  module,
  activeSubPageId,
  onSelectSubPage,
  isLightMode,
}) => {
  // Show all sub-pages as direct pills
  const subPages = module.subPages;
  const activeSubPage =
    module.subPages.find((p) => p.id === activeSubPageId) || module.subPages[0];

  return (
    <div
      className={`w-full mb-6 rounded-2xl border px-4 py-2.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 transition-colors ${
        isLightMode
          ? "bg-white/60 border-[#A1ACAC]/25 text-[#010101]"
          : "bg-[#12141A]/70 border-white/[0.06] text-white"
      }`}
    >
      {/* Breadcrumb Context */}
      <div className="flex items-center gap-2 text-xs">
        <span className="font-semibold text-zinc-400">{module.label}</span>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
        <span
          className={`font-bold px-2 py-0.5 rounded-lg ${
            isLightMode
              ? "bg-[#233E42]/10 text-[#233E42]"
              : "bg-[#D2F800]/15 text-[#D2F800]"
          }`}
        >
          {activeSubPage?.label || "Overview"}
        </span>
      </div>

      {/* Quick Switcher Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
        {subPages.map((subPage) => {
          const isActive = activeSubPageId === subPage.id;
          return (
            <button
              key={subPage.id}
              onClick={() => onSelectSubPage(subPage.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 ${
                isActive
                  ? isLightMode
                    ? "bg-[#233E42] text-white font-semibold shadow-sm"
                    : "bg-[#D2F800] text-black font-bold shadow-[0_0_15px_-2px_rgba(210,248,0,0.3)]"
                  : isLightMode
                  ? "bg-black/5 text-zinc-600 hover:bg-black/10 hover:text-black"
                  : "bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              {subPage.label}
              {subPage.badge && (
                <span className="text-[9px] px-1 py-0.2 rounded font-mono uppercase opacity-80">
                  {subPage.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
