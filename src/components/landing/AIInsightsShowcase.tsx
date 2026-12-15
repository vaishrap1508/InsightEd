"use client";

import React from "react";
import { LANDING_CONTENT } from "@/data/landingContent";
import { Pin, ArrowUpRight } from "lucide-react";

export const AIInsightsShowcase: React.FC = () => {
  const { aiInsights } = LANDING_CONTENT;

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background radial glows */}
      <div className="absolute top-1/2 left-1/3 w-[600px] h-[600px] bg-[#6C5CE7]/[0.05] rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {aiInsights.headline}
          </h2>
          <p className="text-base text-zinc-400 mt-3 font-medium">
            {aiInsights.subtext}
          </p>
        </div>

        {/* 3 Sticky Note Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {aiInsights.items.map((item, idx) => {
            const rotClass =
              idx === 0
                ? "md:-rotate-1.5 hover:rotate-0"
                : idx === 1
                ? "md:rotate-1.5 hover:rotate-0"
                : "md:-rotate-0.8 hover:rotate-0";

            return (
              <div
                key={item.id}
                className={`group relative rounded-[28px] ${item.style.bg} ${item.style.text} border ${item.style.border} p-7 shadow-2xl transition-all duration-300 hover:scale-[1.03] flex flex-col justify-between ${rotClass}`}
              >
                {/* Visual Pin & Badge Row */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full ${item.style.badge}`}
                    >
                      {item.tag}
                    </span>
                    <Pin className="w-4 h-4 opacity-75 group-hover:rotate-45 transition-transform" />
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-black tracking-tight mb-3">
                    {item.title}
                  </h3>

                  {/* Message Body */}
                  <p className="text-sm font-medium leading-relaxed opacity-95">
                    {item.message}
                  </p>
                </div>

                {/* Bottom Metric Pill */}
                <div className="mt-6 pt-4 border-t border-black/10 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-tight">
                    {item.metric}
                  </span>
                  <div className="w-7 h-7 rounded-full bg-black/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

