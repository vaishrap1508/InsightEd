"use client";

import React from "react";
import { Smartphone, RefreshCw, Briefcase, UserCheck } from "lucide-react";

const ROADMAP_ITEMS = [
  {
    title: "Mobile app (Android & iOS)",
    icon: Smartphone,
  },
  {
    title: "College ERP sync",
    icon: RefreshCw,
  },
  {
    title: "Placement portal integration",
    icon: Briefcase,
  },
  {
    title: "Faculty mentor & counsellor support",
    icon: UserCheck,
  },
];

export const ComingSoonStrip: React.FC = () => {
  return (
    <section className="py-12 border-t border-white/[0.06] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Header */}
          <div className="flex flex-col">
            <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-500 font-semibold mb-1">
              Roadmap Preview
            </span>
            <h3 className="text-base font-bold text-zinc-300 tracking-tight">
              What&apos;s next for InsightED
            </h3>
          </div>

          {/* 4 Muted Chips */}
          <div className="flex flex-wrap items-center gap-2.5">
            {ROADMAP_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/[0.07] text-zinc-400 text-xs font-medium hover:border-white/15 transition-colors"
                >
                  <span className="px-1.5 py-0.5 rounded-md bg-zinc-800/80 border border-white/10 text-zinc-400 text-[10px] font-mono uppercase tracking-wider font-bold">
                    Planned
                  </span>
                  <Icon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  <span className="text-zinc-300">{item.title}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

