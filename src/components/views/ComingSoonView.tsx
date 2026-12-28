"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { useDashboardUI } from "@/context/DashboardUIContext";

interface ComingSoonViewProps {
  description: string;
  planned: string[];
}

export const ComingSoonView: React.FC<ComingSoonViewProps> = ({ description, planned }) => {
  const { isLightMode } = useDashboardUI();
  return (
    <section
      className={`mt-6 rounded-[28px] border px-6 py-14 flex flex-col items-center text-center ${
        isLightMode ? "bg-white border-[#E1E8E6]" : "bg-[#14161C] border-white/[0.07]"
      }`}
    >
      <Clock className="w-8 h-8 text-[#D2F800]" aria-hidden="true" />
      <h2 className={`mt-4 text-2xl font-extrabold tracking-tight ${isLightMode ? "text-[#010101]" : "text-white"}`}>
        Coming soon
      </h2>
      <p className="mt-2 max-w-md text-sm text-zinc-400">{description}</p>
      <h3 className="mt-8 text-xs font-semibold text-zinc-500">What we&apos;re planning</h3>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">
        {planned.map((item) => (
          <li
            key={item}
            className={`px-3 py-1.5 rounded-full border text-xs font-medium ${
              isLightMode ? "border-[#E1E8E6] text-zinc-700" : "border-white/10 text-zinc-300"
            }`}
          >
            {item}
          </li>
        ))}
      </ul>
      <Link
        href="/dashboard"
        className="mt-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D2F800] text-black text-xs font-bold hover:bg-[#c3e600]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to dashboard
      </Link>
    </section>
  );
};
