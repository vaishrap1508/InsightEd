"use client";

import React from "react";
import Link from "next/link";
import { LANDING_CONTENT } from "@/data/landingContent";

export const LandingFooter: React.FC = () => {
  const { footer } = LANDING_CONTENT;

  return (
    <footer
      id="about"
      className="bg-[#090A0E] border-t border-white/[0.08] py-8 relative scroll-mt-20 text-zinc-500"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium">
        <p>{footer.copyright}</p>
        <Link
          href="/dashboard"
          className="text-[#D2F800] hover:underline font-bold"
        >
          Open Dashboard →
        </Link>
      </div>
    </footer>
  );
};
