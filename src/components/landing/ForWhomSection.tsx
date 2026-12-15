"use client";

import React from "react";
import { LANDING_CONTENT } from "@/data/landingContent";
import { CheckCircle2 } from "lucide-react";

export const ForWhomSection: React.FC = () => {
  const { forWhom } = LANDING_CONTENT;

  return (
    <section id="for-whom" className="py-24 bg-[#090A0E] relative border-y border-white/[0.06] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {forWhom.headline}
          </h2>
          <p className="text-base text-zinc-400 mt-3 font-medium">
            {forWhom.subtext}
          </p>
        </div>

        {/* 3 Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {forWhom.columns.map((col, idx) => {
            const isFeatured = idx === 0;

            return (
              <div
                key={col.role}
                className={`relative rounded-[30px] p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                  isFeatured
                    ? "bg-[#14161C] border-2 border-[#D2F800]/50 shadow-[0_20px_50px_-10px_rgba(210,248,0,0.15)] ring-1 ring-[#D2F800]/20"
                    : "bg-[#14161C] border border-white/[0.08] shadow-card-dark hover:border-white/[0.18]"
                }`}
              >
                {/* Top Badge */}
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                        isFeatured
                          ? "bg-[#D2F800] text-black font-extrabold"
                          : "bg-white/[0.05] text-zinc-300 border border-white/10"
                      }`}
                    >
                      {col.badge}
                    </span>
                  </div>

                  {/* Role Title */}
                  <h3 className="text-2xl font-black text-white tracking-tight mb-2">
                    {col.role}
                  </h3>

                  {/* Headline */}
                  <p className="text-sm font-medium text-zinc-400 mb-8 leading-relaxed">
                    {col.headline}
                  </p>

                  {/* 3 Key Benefits */}
                  <div className="space-y-4 pt-4 border-t border-white/[0.06]">
                    {col.benefits.map((benefit, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-3">
                        <CheckCircle2
                          className={`w-5 h-5 shrink-0 mt-0.5 ${
                            isFeatured ? "text-[#D2F800]" : "text-emerald-400"
                          }`}
                        />
                        <span className="text-sm text-zinc-300 font-medium leading-snug">
                          {benefit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Role Footer */}
                <div className="mt-8 pt-6 border-t border-white/[0.06] text-xs font-semibold text-zinc-500">
                  <span>Engineered for campus excellence</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

