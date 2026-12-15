"use client";

import React from "react";
import { LANDING_CONTENT } from "@/data/landingContent";
import { FolderSync, EyeOff, Compass } from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  FolderSync,
  EyeOff,
  Compass,
};

export const ProblemStrip: React.FC = () => {
  const { problems } = LANDING_CONTENT;

  return (
    <section className="py-20 bg-[#090A0E] relative border-y border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            {problems.headline}
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-3 font-medium">
            {problems.subtext}
          </p>
        </div>

        {/* 3 Problem Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {problems.items.map((item, idx) => {
            const Icon = ICON_MAP[item.iconName] || FolderSync;

            return (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-[26px] bg-[#14161C] border border-white/[0.07] p-7 transition-all duration-300 hover:border-white/[0.15] hover:-translate-y-1 shadow-card-dark"
              >
                {/* Subtle top indicator bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500/40 via-amber-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* Card Icon */}
                <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-zinc-300 group-hover:text-rose-400 group-hover:border-rose-500/30 transition-colors mb-5 shadow-sm">
                  <Icon className="w-6 h-6 stroke-[1.8]" />
                </div>

                {/* Card Title & Description */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-bold text-zinc-500">
                    0{idx + 1}
                  </span>
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    {item.title}
                  </h3>
                </div>
                <p className="text-sm text-zinc-400 leading-relaxed font-medium">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

