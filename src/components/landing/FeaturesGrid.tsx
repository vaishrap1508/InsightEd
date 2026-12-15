"use client";

import React from "react";
import { LANDING_CONTENT } from "@/data/landingContent";
import {
  LayoutDashboard,
  GraduationCap,
  TrendingUp,
  Briefcase,
  Bot,
  BookOpenCheck,
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  LayoutDashboard,
  GraduationCap,
  TrendingUp,
  Briefcase,
  Bot,
  BookOpenCheck,
};

export const FeaturesGrid: React.FC = () => {
  const { features } = LANDING_CONTENT;

  return (
    <section id="features" className="py-24 relative scroll-mt-20">
      {/* Background glow */}
      <div className="absolute top-1/2 right-1/4 w-[500px] h-[500px] bg-[#D2F800]/[0.03] rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {features.headline}
          </h2>
          <p className="text-base text-zinc-400 mt-3 font-medium">
            {features.subtext}
          </p>
        </div>

        {/* 6 Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.items.map((feature) => {
            const Icon = ICON_MAP[feature.iconName] || LayoutDashboard;

            return (
              <div
                key={feature.id}
                className="group relative overflow-hidden rounded-[28px] bg-[#14161C] border border-white/[0.07] p-7 transition-all duration-300 hover:border-[#D2F800]/40 hover:-translate-y-1.5 shadow-card-dark flex flex-col justify-between"
              >
                {/* Subtle top glare */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#D2F800]/[0.02] rounded-full blur-2xl pointer-events-none group-hover:bg-[#D2F800]/[0.06] transition-colors" />

                <div>
                  {/* Top Row: Icon + Category Badge */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#D2F800] group-hover:scale-110 group-hover:border-[#D2F800]/40 transition-all shadow-sm">
                      <Icon className="w-6 h-6 stroke-[2]" />
                    </div>
                    <span className="text-[11px] font-bold text-zinc-400 bg-white/[0.04] px-2.5 py-1 rounded-full border border-white/[0.06]">
                      {feature.tag}
                    </span>
                  </div>

                  {/* Feature Title */}
                  <h3 className="text-xl font-bold text-white tracking-tight mb-2.5 group-hover:text-[#D2F800] transition-colors">
                    {feature.title}
                  </h3>

                  {/* Feature One-Line Description */}
                  <p className="text-sm text-zinc-400 leading-relaxed font-medium">
                    {feature.description}
                  </p>
                </div>

                {/* Bottom active indicator */}
                <div className="mt-6 pt-4 border-t border-white/[0.05] flex items-center justify-between text-xs text-zinc-500 font-semibold">
                  <span>Included in InsightED</span>
                  <span className="text-[#D2F800] opacity-0 group-hover:opacity-100 transition-opacity">
                    Explore →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

