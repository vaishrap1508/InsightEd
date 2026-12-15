"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  PrimaryModuleConfig,
  SubPageItem,
} from "@/types/navigation";
import {
  X,
  Search,
  Pin,
  PinOff,
  Sparkles,
  ArrowRight,
  Sliders,
  ShieldAlert,
  BookOpen,
  UserCheck,
  Award,
  FileCheck,
  AlertTriangle,
  CalendarDays,
  ListTree,
  FileSpreadsheet,
  ClipboardList,
  Users,
  Calendar,
  BookMarked,
  FolderArchive,
  Activity,
  LineChart,
  BarChart3,
  Grid3X3,
  FileText,
  FolderDown,
  Target,
  Building2,
  FileSearch,
  FileEdit,
  Milestone,
  Video,
  Compass,
  Route,
  Library,
  Layers,
  FileArchive,
  PenTool,
  PlaySquare,
  FileCode,
  FolderGit2,
  BadgeCheck,
  Sparkle,
  Bot,
  MessageSquare,
  CalendarClock,
  UserCog,
  FileCheck2,
  HelpCircle,
  Lightbulb,
  Receipt,
  CreditCard,
  Home,
  Bus,
  CalendarX,
  ClipboardEdit,
  MessageCircleHeart,
  DownloadCloud,
  Megaphone,
  PartyPopper,
  Users2,
  Wrench,
  Presentation,
  Briefcase,
  Trophy,
  Newspaper,
  LayoutGrid,
  PieChart,
  Clock,
  CalendarCheck,
  StickyNote,
  GraduationCap,
  TrendingUp,
  BookOpenCheck,
  School,
} from "lucide-react";

// Icon mapping dictionary
const ICON_MAP: Record<string, React.ElementType> = {
  LayoutDashboard: LayoutGrid,
  LayoutGrid,
  PieChart,
  Clock,
  CalendarCheck,
  StickyNote,
  GraduationCap,
  Sliders,
  ShieldAlert,
  BookOpen,
  UserCheck,
  Award,
  FileCheck,
  AlertTriangle,
  CalendarDays,
  ListTree,
  FileSpreadsheet,
  ClipboardList,
  Users,
  Calendar,
  BookMarked,
  FolderArchive,
  TrendingUp,
  Activity,
  LineChart,
  BarChart3,
  Grid3X3,
  Sparkles,
  FileText,
  FolderDown,
  Briefcase,
  Target,
  Building2,
  FileSearch,
  FileEdit,
  Milestone,
  Video,
  Compass,
  Route,
  BookOpenCheck,
  Library,
  Layers,
  FileArchive,
  PenTool,
  PlaySquare,
  FileCode,
  FolderGit2,
  BadgeCheck,
  Sparkle,
  Bot,
  MessageSquare,
  CalendarClock,
  UserCog,
  FileCheck2,
  HelpCircle,
  Lightbulb,
  Receipt,
  CreditCard,
  Home,
  Bus,
  CalendarX,
  ClipboardEdit,
  MessageCircleHeart,
  DownloadCloud,
  School,
  Megaphone,
  PartyPopper,
  Users2,
  Wrench,
  Presentation,
  Trophy,
  Newspaper,
};

interface MegaNavPanelProps {
  module: PrimaryModuleConfig;
  activeSubPageId?: string;
  onSelectSubPage: (subPageId: string) => void;
  onClose: () => void;
  isPinned: boolean;
  onTogglePin: () => void;
  isLightMode: boolean;
  isSidebarExpanded?: boolean;
}

export const MegaNavPanel: React.FC<MegaNavPanelProps> = ({
  module,
  activeSubPageId,
  onSelectSubPage,
  onClose,
  isPinned,
  onTogglePin,
  isLightMode,
  isSidebarExpanded = false,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isPinned) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, isPinned]);

  const filteredSubPages = useMemo(() => {
    return module.subPages.filter((item) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" ||
        (selectedCategory === "popular" ? item.isPopular : item.category === selectedCategory);

      return matchesSearch && matchesCategory;
    });
  }, [module.subPages, searchQuery, selectedCategory]);

  // Group filtered pages by category
  const groupedSubPages = useMemo(() => {
    const groups: Record<string, SubPageItem[]> = {};
    filteredSubPages.forEach((item) => {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    });
    return groups;
  }, [filteredSubPages]);

  const ModuleIcon = ICON_MAP[module.iconName] || Layers;

  return (
    <div
      className={`absolute ${
        isSidebarExpanded ? "left-[252px]" : "left-[84px]"
      } top-4 z-50 w-[780px] max-w-[calc(100vw-110px)] max-h-[calc(100vh-80px)] rounded-[32px] overflow-hidden flex flex-col transition-all duration-300 animate-in fade-in zoom-in-95 shadow-[0_30px_90px_rgba(0,0,0,0.7)] ${
        isLightMode
          ? "bg-[#F0F4F8]/95 border border-[#A1ACAC]/40 text-[#010101] backdrop-blur-2xl shadow-[0_20px_60px_rgba(35,62,66,0.2)]"
          : "bg-[#111319]/95 border border-white/[0.1] text-white backdrop-blur-2xl"
      }`}
    >
      {/* Header Bar */}
      <div
        className={`px-6 py-5 border-b flex items-center justify-between ${
          isLightMode ? "border-[#A1ACAC]/20 bg-white/40" : "border-white/[0.06] bg-white/[0.02]"
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg ${
              isLightMode
                ? "bg-[#233E42] text-[#D2F800]"
                : "bg-[#D2F800] text-black shadow-[0_0_20px_-3px_rgba(210,248,0,0.4)]"
            }`}
          >
            <ModuleIcon className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold tracking-tight">{module.label}</h3>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  isLightMode
                    ? "bg-[#233E42]/10 text-[#233E42]"
                    : "bg-white/[0.08] text-zinc-300 border border-white/[0.06]"
                }`}
              >
                {module.subPages.length} pages
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-medium">{module.tagline}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onTogglePin}
            className={`p-2 rounded-xl transition-colors ${
              isPinned
                ? isLightMode
                  ? "bg-[#233E42] text-white"
                  : "bg-[#D2F800] text-black font-semibold"
                : isLightMode
                ? "text-zinc-500 hover:bg-black/5"
                : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"
            }`}
            title={isPinned ? "Unpin navigation panel" : "Pin navigation panel"}
          >
            {isPinned ? <Pin className="w-4 h-4 fill-current" /> : <PinOff className="w-4 h-4" />}
          </button>

          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isLightMode
                ? "text-zinc-500 hover:bg-black/5 hover:text-black"
                : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"
            }`}
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div
        className={`px-6 py-3.5 border-b flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between ${
          isLightMode ? "border-[#A1ACAC]/20 bg-[#D2DDD4]/30" : "border-white/[0.04] bg-white/[0.01]"
        }`}
      >
        {/* Search Input */}
        <div
          className={`relative flex-1 flex items-center rounded-2xl px-3.5 py-2 border transition-all ${
            isLightMode
              ? "bg-white border-[#A1ACAC]/30 focus-within:border-[#233E42]"
              : "bg-[#090A0E] border-white/[0.08] focus-within:border-[#D2F800]/50"
          }`}
        >
          <Search className="w-4 h-4 text-zinc-400 mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${module.label} sub-pages (e.g. ${module.subPages[0]?.label || "..."})...`}
            className="w-full bg-transparent text-sm focus:outline-none placeholder:text-zinc-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-xs text-zinc-400 hover:text-white px-1"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === "all"
                ? isLightMode
                  ? "bg-[#233E42] text-white"
                  : "bg-white text-black"
                : isLightMode
                ? "bg-black/5 text-zinc-600 hover:bg-black/10"
                : "bg-white/[0.05] text-zinc-400 hover:bg-white/[0.08] hover:text-white"
            }`}
          >
            All
          </button>

          <button
            onClick={() => setSelectedCategory("popular")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-all ${
              selectedCategory === "popular"
                ? isLightMode
                  ? "bg-[#233E42] text-white"
                  : "bg-[#D2F800] text-black"
                : isLightMode
                ? "bg-black/5 text-zinc-600 hover:bg-black/10"
                : "bg-white/[0.05] text-zinc-400 hover:bg-white/[0.08] hover:text-white"
            }`}
          >
            <Sparkles className="w-3 h-3" />
            Popular
          </button>

          {module.categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? isLightMode
                    ? "bg-[#233E42] text-white"
                    : "bg-white text-black"
                  : isLightMode
                  ? "bg-black/5 text-zinc-600 hover:bg-black/10"
                  : "bg-white/[0.05] text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-Pages Categorized Grid Container */}
      <div className="p-6 overflow-y-auto max-h-[520px] space-y-6 scrollbar-thin">
        {Object.keys(groupedSubPages).length === 0 ? (
          <div className="text-center py-12 text-zinc-400">
            <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-semibold">No sub-pages match &quot;{searchQuery}&quot;</p>
            <p className="text-xs text-zinc-500 mt-1">Try another keyword or clear the search filter.</p>
          </div>
        ) : (
          Object.entries(groupedSubPages).map(([category, items]) => (
            <div key={category} className="space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  {category}
                </span>
                <div
                  className={`h-[1px] flex-1 ${
                    isLightMode ? "bg-[#A1ACAC]/20" : "bg-white/[0.06]"
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {items.map((subPage) => {
                  const PageIcon = ICON_MAP[subPage.iconName] || Layers;
                  const isActive = activeSubPageId === subPage.id;

                  return (
                    <button
                      key={subPage.id}
                      onClick={() => {
                        onSelectSubPage(subPage.id);
                        if (!isPinned) onClose();
                      }}
                      className={`group relative text-left p-3.5 rounded-2xl border transition-all duration-200 flex items-start gap-3.5 ${
                        isActive
                          ? isLightMode
                            ? "bg-[#D2DDD4]/60 border-[#233E42] shadow-sm"
                            : "bg-[#D2F800]/10 border-[#D2F800]/60 shadow-[0_0_20px_-4px_rgba(210,248,0,0.25)]"
                          : isLightMode
                          ? "bg-white/80 border-[#A1ACAC]/20 hover:border-[#233E42]/40 hover:bg-white hover:shadow-sm"
                          : "bg-white/[0.03] border-white/[0.05] hover:border-white/20 hover:bg-white/[0.06]"
                      }`}
                    >
                      {/* Icon */}
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                          isActive
                            ? isLightMode
                              ? "bg-[#233E42] text-[#D2F800]"
                              : "bg-[#D2F800] text-black"
                            : isLightMode
                            ? "bg-[#233E42]/10 text-[#233E42]"
                            : "bg-white/[0.07] text-zinc-300 group-hover:text-white"
                        }`}
                      >
                        <PageIcon className="w-4 h-4 stroke-[2]" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span
                            className={`text-sm font-semibold truncate ${
                              isActive
                                ? isLightMode
                                  ? "text-[#233E42] font-bold"
                                  : "text-[#D2F800] font-bold"
                                : ""
                            }`}
                          >
                            {subPage.label}
                          </span>

                          {subPage.badge && (
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.2 rounded-md uppercase tracking-wider ${
                                subPage.badgeType === "lime"
                                  ? "bg-[#D2F800]/20 text-[#D2F800]"
                                  : subPage.badgeType === "purple"
                                  ? "bg-[#5843E4]/20 text-[#8B7CFF]"
                                  : subPage.badgeType === "amber"
                                  ? "bg-amber-500/20 text-amber-400"
                                  : subPage.badgeType === "emerald"
                                  ? "bg-emerald-500/20 text-emerald-400"
                                  : "bg-blue-500/20 text-blue-400"
                              }`}
                            >
                              {subPage.badge}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                          {subPage.description}
                        </p>
                      </div>

                      {/* Hover Arrow Indicator */}
                      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowRight
                          className={`w-4 h-4 ${
                            isLightMode ? "text-[#233E42]" : "text-[#D2F800]"
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Info & Quick Switcher Tip */}
      <div
        className={`px-6 py-3 border-t flex items-center justify-between text-xs text-zinc-400 ${
          isLightMode ? "border-[#A1ACAC]/20 bg-white/30" : "border-white/[0.04] bg-white/[0.02]"
        }`}
      >
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#D2F800]" />
          Select any sub-page to jump directly into the workspace
        </span>
        <span className="hidden sm:inline text-zinc-500 font-mono text-[11px]">
          Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">Esc</kbd> to close
        </span>
      </div>
    </div>
  );
};
