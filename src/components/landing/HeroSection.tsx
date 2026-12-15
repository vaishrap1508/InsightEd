"use client";

import React from "react";
import Link from "next/link";
import { LANDING_CONTENT } from "@/data/landingContent";
import { ArrowRight, Sparkles, GraduationCap, CheckCircle2 } from "lucide-react";

export const HeroSection: React.FC = () => {
  const { hero } = LANDING_CONTENT;

  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Background radial ambient lights */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[#D2F800]/[0.05] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-[#6C5CE7]/[0.08] rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Hero Column: Copy & Actions */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs font-semibold text-zinc-300 mb-6 backdrop-blur-md shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#D2F800] animate-pulse" />
              <span>{hero.pillText}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1] mb-6">
              Your academics and career,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-zinc-400">
                finally in one place.
              </span>
            </h1>

            {/* Subtext */}
            <p className="text-base sm:text-lg text-zinc-400 font-medium leading-relaxed max-w-xl mb-8">
              {hero.subtext}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
              <Link
                href={hero.getStartedHref}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#D2F800] text-black font-extrabold text-sm shadow-[0_0_28px_-4px_rgba(210,248,0,0.45)] hover:bg-[#c3e600] hover:scale-105 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>{hero.getStartedText}</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </Link>
              <Link
                href={hero.loginHref}
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-2xl border border-white/15 bg-white/[0.02] text-zinc-200 font-bold text-sm hover:text-white hover:border-[#D2F800]/50 hover:bg-white/[0.06] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F800]"
              >
                {hero.loginText}
              </Link>
            </div>

            {/* Student Trust Stats */}
            <div className="flex items-center gap-6 mt-10 pt-8 border-t border-white/[0.08] text-xs font-semibold text-zinc-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D2F800]" />
                <span>Zero ERP manual entry</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D2F800]" />
                <span>Real-time safe bunks</span>
              </div>
            </div>
          </div>

          {/* Right Hero Column: Tilted Dashboard Mockup */}
          <div className="lg:col-span-6 relative perspective-container">
            <div className="relative group mx-auto max-w-[620px] transition-transform duration-700 ease-out hover:scale-[1.02]">
              {/* Outer Subtle Ambient Sheen Glow behind the card */}
              <div className="absolute -inset-1 bg-gradient-to-r from-[#D2F800]/10 via-[#6C5CE7]/15 to-[#D2F800]/10 rounded-[34px] blur-xl opacity-30 group-hover:opacity-60 transition-opacity duration-700 pointer-events-none" />

              {/* Tilted Card Frame */}
              <div className="relative rounded-[30px] border border-white/15 bg-[#0D0F13] p-2.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] transform -rotate-2 hover:rotate-0 transition-transform duration-700">
                {/* Browser Title Bar Mimic */}
                <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/[0.06] mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-[11px] font-mono text-zinc-500 tracking-wider">
                    insighted.hitam.edu/dashboard
                  </span>
                  <div className="w-8" />
                </div>

                {/* Dashboard Image Mockup */}
                <div className="overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#090A0E] aspect-[16/10] relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={hero.dashboardImage.src}
                    alt={hero.dashboardImage.alt}
                    className="w-full h-full object-cover select-none"
                    loading="eager"
                  />
                </div>

                {/* Floating Micro Badge 1: CGPA */}
                <div className="absolute -bottom-4 -left-4 hidden sm:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#14161C] border border-white/15 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2">
                  <div className="w-8 h-8 rounded-xl bg-[#D2F800]/15 border border-[#D2F800]/30 flex items-center justify-center text-[#D2F800]">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-zinc-400">
                      Current CGPA
                    </span>
                    <span className="text-xs font-black text-white">
                      8.74 / 10.00
                    </span>
                  </div>
                </div>

                {/* Floating Micro Badge 2: ATS Score */}
                <div className="absolute -top-4 -right-4 hidden sm:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#14161C] border border-white/15 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2">
                  <div className="w-8 h-8 rounded-xl bg-[#6C5CE7]/15 border border-[#6C5CE7]/30 flex items-center justify-center text-[#6C5CE7]">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-zinc-400">
                      ATS Match
                    </span>
                    <span className="text-xs font-black text-white">
                      96% Stripe SWE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

