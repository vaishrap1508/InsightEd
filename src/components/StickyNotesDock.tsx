"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Insight, InsightType } from "@/types/student";
import { StickyNoteInsight } from "@/types/dashboard";
import { Sparkles, Pin, X, ArrowUpRight } from "lucide-react";

// Module names sent by the backend with each insight -> page to open
const MODULE_ROUTES: Record<string, string> = {
  "Academic Intelligence": "/dashboard/academic",
  "Attendance & Safe Bunk": "/dashboard/academic",
  "Placement Hub": "/dashboard/career",
};

interface StickyNotesDockProps {
  insights?: Insight[];
  notes?: StickyNoteInsight[];
}

export const StickyNotesDock: React.FC<StickyNotesDockProps> = ({
  insights: controlledInsights,
  notes: legacyNotes,
}) => {
  const [activeItems, setActiveItems] = useState<(Insight | StickyNoteInsight)[]>([]);

  useEffect(() => {
    if (controlledInsights) {
      setActiveItems(controlledInsights);
    } else if (legacyNotes) {
      setActiveItems(legacyNotes);
    }
  }, [controlledInsights, legacyNotes]);

  const dismissItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveItems((prev) => prev.filter((n) => n.id !== id));
  };

  const getVariantStyles = (typeOrVariant: string) => {
    switch (typeOrVariant) {
      case "academic":
      case "lavender":
        return {
          bg: "bg-[#EAE6FE]",
          text: "text-[#372A75]",
          border: "border-[#D4CCFC]",
          badge: "bg-[#372A75]/10 text-[#372A75]",
          pinColor: "text-[#6C5CE7]",
          rotation: -1.5,
        };
      case "career":
      case "mint":
        return {
          bg: "bg-[#D4F4E2]",
          text: "text-[#174E32]",
          border: "border-[#B5ECC9]",
          badge: "bg-[#174E32]/10 text-[#174E32]",
          pinColor: "text-[#1B8354]",
          rotation: 1.2,
        };
      case "attendance":
      case "yellow":
      default:
        return {
          bg: "bg-[#FEF0C3]",
          text: "text-[#694A08]",
          border: "border-[#FDE080]",
          badge: "bg-[#694A08]/10 text-[#694A08]",
          pinColor: "text-[#D97706]",
          rotation: -0.8,
        };
    }
  };

  if (activeItems.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-white/[0.06]">
      {/* Title */}
      <div className="flex items-center justify-between pb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#D2F800]" />
          <h3 className="text-base font-bold text-white tracking-tight">
            AI Insights & Academic Recommendations
          </h3>
          <span className="text-xs text-zinc-500 font-medium ml-1">
            (Ambient Sticky Notes)
          </span>
        </div>
        <span className="text-xs font-semibold text-zinc-400">
          {activeItems.length} Active Nudges
        </span>
      </div>

      {/* Sticky Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {activeItems.map((item) => {
          // Normalize between Insight and legacy StickyNoteInsight
          const isStudentInsight = "type" in item && "message" in item;
          const typeKey = isStudentInsight ? (item as Insight).type : (item as StickyNoteInsight).variant;
          const styles = getVariantStyles(typeKey);

          const badge = isStudentInsight ? (item as Insight).tag : (item as StickyNoteInsight).badge;
          const metric = isStudentInsight ? (item as Insight).metric : (item as StickyNoteInsight).metricBoost;
          const title = item.title;
          const body = isStudentInsight ? (item as Insight).message : (item as StickyNoteInsight).content;
          const targetModule = isStudentInsight ? (item as Insight).module : (item as StickyNoteInsight).targetModule;
          const rotation = "rotationDeg" in item ? (item as StickyNoteInsight).rotationDeg : styles.rotation;

          return (
            <div
              key={item.id}
              style={{
                transform: `rotate(${rotation}deg)`,
              }}
              className={`group relative overflow-hidden rounded-[22px] p-5 border shadow-sticky-soft transition-all duration-300 hover:rotate-0 hover:scale-[1.03] hover:-translate-y-1 hover:shadow-2xl ${styles.bg} ${styles.border}`}
            >
              {/* Pushpin at top center */}
              <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
                <Pin className={`w-3.5 h-3.5 ${styles.pinColor} fill-current`} />
              </div>

              {/* Dismiss button */}
              <button
                onClick={(e) => dismissItem(item.id, e)}
                className="absolute top-3 right-3 w-5 h-5 rounded-full bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/20"
                title="Dismiss insight"
              >
                <X className={`w-3 h-3 ${styles.text}`} />
              </button>

              {/* Note Content */}
              <div className="flex flex-col justify-between h-full pt-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${styles.badge}`}
                    >
                      {badge}
                    </span>
                    {metric && (
                      <span className={`text-[11px] font-bold tabular-nums ${styles.text}`}>
                        {metric}
                      </span>
                    )}
                  </div>

                  <h4 className={`text-sm font-bold leading-snug ${styles.text}`}>
                    {title}
                  </h4>
                  <p
                    className={`text-xs font-medium leading-relaxed mt-1.5 opacity-90 ${styles.text}`}
                  >
                    {body}
                  </p>
                </div>

                {/* Footer action link */}
                <div className={`mt-4 pt-3 border-t border-black/10 flex items-center justify-between gap-2 text-xs font-bold ${styles.text}`}>
                  <span className="opacity-75">Module: {targetModule}</span>
                  <Link
                    href={MODULE_ROUTES[targetModule ?? ""] ?? "/dashboard/academic"}
                    className="shrink-0 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform hover:underline"
                  >
                    <span>Explore</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
