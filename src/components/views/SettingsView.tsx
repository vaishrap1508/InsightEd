"use client";

import React, { useState } from "react";
import {
  User,
  Shield,
  Bell,
  Sliders,
  Check,
  Save,
  RotateCcw,
} from "lucide-react";

interface SettingsViewProps {
  isLightMode: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ isLightMode }) => {
  const [targetCgpa, setTargetCgpa] = useState("9.20");
  const [attendanceAlertThreshold, setAttendanceAlertThreshold] = useState("80");
  const [targetRole, setTargetRole] = useState("Distributed Systems Engineer");
  const [autoSyncERP, setAutoSyncERP] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6 mt-6 animate-fade-in max-w-4xl">
      {/* Top Banner */}
      <div
        className={`rounded-[28px] p-6 lg:p-8 border shadow-card-dark transition-colors duration-300 ${
          isLightMode
            ? "bg-white border-[#E1E8E6]"
            : "bg-[#14161C] border-white/[0.07]"
        }`}
      >
        <div className="pb-4 border-b border-white/[0.06]">
          <h2
            className={`text-2xl lg:text-3xl font-extrabold tracking-tight ${
              isLightMode ? "text-[#010101]" : "text-white"
            }`}
          >
            Platform Settings & Target Calibration
          </h2>
          <p
            className={`text-sm font-medium mt-1 ${
              isLightMode ? "text-[#5E6161]" : "text-zinc-400"
            }`}
          >
            Configure your target career path, academic threshold alerts, and university data sync.
          </p>
        </div>

        {/* Settings Form */}
        <div className="flex flex-col gap-6 pt-6">
          {/* Target Role & Career Path */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                className={`block text-xs font-bold uppercase tracking-wider mb-2 ${
                  isLightMode ? "text-zinc-700" : "text-zinc-300"
                }`}
              >
                Target Career Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-semibold focus:outline-none focus:border-[#D2F800] border transition-colors ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6] text-black"
                    : "bg-[#1A1D24] border-white/[0.08] text-white"
                }`}
              />
            </div>

            <div>
              <label
                className={`block text-xs font-bold uppercase tracking-wider mb-2 ${
                  isLightMode ? "text-zinc-700" : "text-zinc-300"
                }`}
              >
                Target Graduation CGPA
              </label>
              <input
                type="text"
                value={targetCgpa}
                onChange={(e) => setTargetCgpa(e.target.value)}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-semibold focus:outline-none focus:border-[#D2F800] border transition-colors ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6] text-black"
                    : "bg-[#1A1D24] border-white/[0.08] text-white"
                }`}
              />
            </div>
          </div>

          {/* Attendance Risk Threshold */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                className={`text-xs font-bold uppercase tracking-wider ${
                  isLightMode ? "text-zinc-700" : "text-zinc-300"
                }`}
              >
                Attendance Warning Alert Threshold ({attendanceAlertThreshold}%)
              </label>
              <span className="text-xs text-[#D2F800] font-bold">
                Alert trigger when below {attendanceAlertThreshold}%
              </span>
            </div>
            <input
              type="range"
              min="75"
              max="90"
              step="1"
              value={attendanceAlertThreshold}
              onChange={(e) => setAttendanceAlertThreshold(e.target.value)}
              className="w-full accent-[#D2F800] h-2 bg-zinc-700 rounded-lg cursor-pointer"
            />
          </div>

          {/* Connected Integrations */}
          <div className="pt-4 border-t border-white/[0.06]">
            <h3
              className={`text-sm font-bold mb-3 ${
                isLightMode ? "text-[#010101]" : "text-white"
              }`}
            >
              Connected Academic & Code Integrations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div
                className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.05]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-xs font-bold">University ERP</span>
                </div>
                <span className="text-[11px] text-emerald-400 font-semibold">
                  Synced
                </span>
              </div>

              <div
                className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.05]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-xs font-bold">GitHub Telemetry</span>
                </div>
                <span className="text-[11px] text-emerald-400 font-semibold">
                  Active
                </span>
              </div>

              <div
                className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.05]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-xs font-bold">LeetCode / Codeforces</span>
                </div>
                <span className="text-[11px] text-emerald-400 font-semibold">
                  Connected
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.06]">
            <button className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold text-zinc-400 hover:text-white transition-colors">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D2F800] text-black font-bold text-xs hover:bg-[#c3e600] transition-transform hover:scale-105 active:scale-95 shadow-sm"
            >
              {isSaved ? <Check className="w-4 h-4 stroke-[3]" /> : <Save className="w-4 h-4" />}
              <span>{isSaved ? "Saved Successfully!" : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
