"use client";

import React from "react";
import Link from "next/link";
import { LANDING_CONTENT } from "@/data/landingContent";
import { ArrowRight } from "lucide-react";

export const FinalCtaBanner: React.FC = () => {
  const { cta } = LANDING_CONTENT;

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative rounded-[36px] bg-gradient-to-r from-[#171A21] via-[#14161C] to-[#171A21] border border-white/10 p-10 sm:p-16 text-center shadow-2xl overflow-hidden">
          {/* Ambient Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#D2F800]/[0.08] rounded-full blur-[120px] pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
            {/* Headline */}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-5 leading-tight">
              Start your success journey
            </h2>

            {/* Subtext */}
            <p className="text-base sm:text-lg text-zinc-400 font-medium leading-relaxed max-w-xl mb-9">
              {cta.subtext}
            </p>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-4 w-full sm:w-auto">
              <Link
                href={cta.buttonHref}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-[#D2F800] text-black font-extrabold text-sm shadow-[0_0_35px_-4px_rgba(210,248,0,0.5)] hover:bg-[#c3e600] hover:scale-105 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>{cta.buttonText}</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </Link>
              <a
                href={cta.secondaryHref}
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-4 rounded-2xl border border-white/15 bg-white/[0.03] text-zinc-200 font-bold text-sm hover:text-white hover:border-[#D2F800]/50 hover:bg-white/[0.06] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F800]"
              >
                {cta.secondaryText}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

