"use client";

import React, { useState } from "react";
import {
  Layers,
  CreditCard,
  Receipt,
  Home,
  Bus,
  CalendarX,
  Award,
  ClipboardEdit,
  DownloadCloud,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Plus,
} from "lucide-react";

interface ServicesViewProps {
  isLightMode: boolean;
  activeSubPageId?: string;
  onSelectSubPage?: (id: string) => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({
  isLightMode,
  activeSubPageId = "fee-details",
}) => {
  const [selectedServiceTab, setSelectedServiceTab] = useState(activeSubPageId);

  const feeSummary = {
    totalTuition: "₹1,24,000",
    paidAmount: "₹1,24,000",
    balanceDue: "₹0",
    status: "All Cleared",
    receiptId: "REC-2025-66190",
    paidDate: "Jan 12, 2025",
  };

  const leaveRequests = [
    {
      id: "LR-104",
      reason: "ACM Regional Hackathon (IIT Bombay)",
      type: "Academic Duty Outpass",
      from: "Apr 25, 2025",
      to: "Apr 28, 2025",
      status: "Approved",
      facultyMentor: "Dr. K. Raman",
    },
    {
      id: "LR-102",
      reason: "Home Visit (Family Function)",
      type: "Casual Leave",
      from: "Mar 10, 2025",
      to: "Mar 12, 2025",
      status: "Approved",
      facultyMentor: "Warden Office",
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top 3-Card Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Fee Settlement Card */}
        <div
          className={`p-6 rounded-[28px] border transition-all ${
            isLightMode
              ? "bg-[#F0F4F8] border-[#A1ACAC]/30 shadow-sm"
              : "bg-[#14161C] border-white/5 shadow-2xl"
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-emerald-400" />
              Fee Settlement
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {feeSummary.status}
            </span>
          </div>

          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-3xl font-black text-white">{feeSummary.balanceDue}</span>
            <span className="text-xs text-zinc-400">due for Sem 6</span>
          </div>
          <p className="text-xs text-zinc-400 mb-4">
            Total {feeSummary.paidAmount} settled on {feeSummary.paidDate}.
          </p>

          <button
            className={`w-full py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
              isLightMode
                ? "bg-white border-[#A1ACAC]/30 text-zinc-800 hover:border-[#233E42]"
                : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            Download Tax Receipt #{feeSummary.receiptId}
          </button>
        </div>

        {/* Hostel Allocation */}
        <div
          className={`p-6 rounded-[28px] border transition-all ${
            isLightMode
              ? "bg-[#F0F4F8] border-[#A1ACAC]/30 shadow-sm"
              : "bg-[#14161C] border-white/5 shadow-2xl"
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Home className="w-4 h-4 text-[#D2F800]" />
              Hostel Allocation
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D2F800]/20 text-[#D2F800]">
              Block B-412
            </span>
          </div>

          <div className="space-y-2 text-xs mb-4">
            <div className="flex justify-between py-1 border-b border-white/[0.04]">
              <span className="text-zinc-400">Room Type</span>
              <span className="font-semibold text-zinc-200">Double AC Deluxe</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/[0.04]">
              <span className="text-zinc-400">Chief Warden</span>
              <span className="font-semibold text-zinc-200">Dr. M. K. Narayanan</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-zinc-400">Night Curfew</span>
              <span className="font-mono text-zinc-300">10:30 PM (Biometric)</span>
            </div>
          </div>

          <button
            className={`w-full py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
              isLightMode
                ? "bg-white border-[#A1ACAC]/30 text-zinc-800 hover:border-[#233E42]"
                : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            Mess Menu & Laundry Slot
          </button>
        </div>

        {/* Transport Fleet & GPS */}
        <div
          className={`p-6 rounded-[28px] border transition-all ${
            isLightMode
              ? "bg-[#F0F4F8] border-[#A1ACAC]/30 shadow-sm"
              : "bg-[#14161C] border-white/5 shadow-2xl"
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Bus className="w-4 h-4 text-[#8B7CFF]" />
              Transit & Bus Pass
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
              Valid: 2025
            </span>
          </div>

          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-3xl font-black text-white">Route #14</span>
            <span className="text-xs text-emerald-400 font-semibold">Active Transit</span>
          </div>
          <p className="text-xs text-zinc-400 mb-4">
            Next departure to Central Station in <span className="font-bold text-[#D2F800]">12 mins</span>.
          </p>

          <button
            className={`w-full py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
              isLightMode
                ? "bg-white border-[#A1ACAC]/30 text-zinc-800 hover:border-[#233E42]"
                : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            Live GPS Route Map
          </button>
        </div>
      </div>

      {/* Leave Requests & Digital Out-Pass Tracking */}
      <div
        className={`p-6 sm:p-7 rounded-[32px] border transition-all ${
          isLightMode
            ? "bg-[#F0F4F8] border-[#A1ACAC]/30 shadow-sm"
            : "bg-[#14161C] border-white/5 shadow-2xl"
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2">
              <CalendarX className="w-5 h-5 text-[#D2F800]" />
              Digital Leave Requests & Out-Pass Permits
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Automated workflow linking mentor sign-off, hostel biometric gate, and parent SMS notification.
            </p>
          </div>

          <button className="px-3.5 py-2 rounded-xl bg-[#D2F800] text-black font-bold text-xs flex items-center gap-1.5 hover:bg-[#bce000] transition-colors">
            <Plus className="w-4 h-4" />
            Apply Out-Pass
          </button>
        </div>

        <div className="space-y-3">
          {leaveRequests.map((lr) => (
            <div
              key={lr.id}
              className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isLightMode
                  ? "bg-white border-[#A1ACAC]/20"
                  : "bg-[#0E1015] border-white/[0.04]"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isLightMode
                      ? "bg-emerald-500/10 text-emerald-600"
                      : "bg-emerald-500/10 text-emerald-400"
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{lr.reason}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                      {lr.status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    {lr.type} • Duration: <span className="text-zinc-200 font-medium">{lr.from} to {lr.to}</span> • Signed by {lr.facultyMentor}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                    isLightMode
                      ? "bg-white border-[#A1ACAC]/30 text-zinc-700 hover:border-[#233E42]"
                      : "bg-white/5 border-white/10 text-zinc-300 hover:text-white"
                  }`}
                >
                  View QR Permit
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
