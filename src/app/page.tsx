import React from "react";
import type { Metadata } from "next";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { ProblemStrip } from "@/components/landing/ProblemStrip";
import { FeaturesGrid } from "@/components/landing/FeaturesGrid";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { AIInsightsShowcase } from "@/components/landing/AIInsightsShowcase";
import { ForWhomSection } from "@/components/landing/ForWhomSection";
import { FinalCtaBanner } from "@/components/landing/FinalCtaBanner";
import { ComingSoonStrip } from "@/components/landing/ComingSoonStrip";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "InsightED — AI-Powered Student Success Platform",
  description:
    "InsightED turns your college attendance, internal marks, and technical skills into clear academic insights and personalised career guidance.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#090A0E] text-white selection:bg-[#D2F800] selection:text-black">
      {/* Skip to Content Link for Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 px-4 py-2 rounded-xl bg-[#D2F800] text-black font-bold text-xs"
      >
        Skip to main content
      </a>

      {/* 1. Header Navigation */}
      <LandingNavbar />

      {/* Main Page Flow */}
      <main id="main-content" className="relative overflow-hidden">
        {/* 2. Hero Section */}
        <HeroSection />

        {/* 3. Problem Strip */}
        <ProblemStrip />

        {/* 4. Features Grid */}
        <FeaturesGrid />

        {/* 5. How It Works Pipeline */}
        <HowItWorksSection />

        {/* 6. AI Insights Sticky Notes Showcase */}
        <AIInsightsShowcase />

        {/* 7. For Whom Stakeholder Matrix */}
        <ForWhomSection />

        {/* 8. Final Call to Action Banner */}
        <FinalCtaBanner />

        {/* 9. Low-Key Roadmap: Coming Soon Strip */}
        <ComingSoonStrip />
      </main>

      {/* 10. Footer */}
      <LandingFooter />
    </div>
  );
}
