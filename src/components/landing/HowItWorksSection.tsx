"use client";

import React from "react";
import { LANDING_CONTENT } from "@/data/landingContent";
import { KeyRound, BarChart3, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  KeyRound,
  BarChart3,
  Sparkles,
  CheckCircle2,
};

export const HowItWorksSection: React.FC = () => {
  const { howItWorks } = LANDING_CONTENT;

  return (
    <section id="how-it-works" className="py-24 bg-[#090A0E] relative border-y border-white/[0.06] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {howItWorks.headline}
          </h2>
          <p className="text-base text-zinc-400 mt-3 font-medium">
            {howItWorks.subtext}
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {howItWorks.steps.map((step, idx) => {
            const Icon = ICON_MAP[step.iconName] || CheckCircle2;

            return (
              <div
                key={step.step}
                className="group relative rounded-[28px] bg-[#14161C] border border-white/[0.07] p-7 transition-all duration-300 hover:border-white/[0.15] hover:-translate-y-1 shadow-card-dark flex flex-col justify-between"
              >
                <div>
                  {/* Step Number Badge + Icon */}
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl font-black text-[#D2F800] tracking-tighter tabular-nums">
                      0{step.step}
                    </span>
                    <div className="w-11 h-11 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-zinc-300 group-hover:text-white group-hover:scale-105 transition-all shadow-sm">
                      <Icon className="w-5 h-5 stroke-[2]" />
                    </div>
                  </div>

                  {/* Step Title */}
                  <h3 className="text-lg font-bold text-white tracking-tight mb-2.5">
                    {step.title}
                  </h3>

                  {/* Step Description */}
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-medium">
                    {step.description}
                  </p>
                </div>

                {/* Step Connector cue for desktop */}
                {idx < 3 && (
                  <div className="hidden lg:block absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 text-zinc-600">
                    <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

