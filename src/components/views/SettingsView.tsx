"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { useReminders } from "@/context/RemindersContext";
import {
  getCareerRoles,
  getStudentSettings,
  updateStudentSettings,
} from "@/lib/api/career";
import { CareerRoleItem, StudentSettings } from "@/types/student";
import { Check, Save, RotateCcw, Loader2 } from "lucide-react";

const PROFILE_LINKS = [
  { key: "linkedin_url", label: "LinkedIn", placeholder: "linkedin.com/in/your-name" },
  { key: "github_url", label: "GitHub", placeholder: "github.com/your-name" },
  { key: "leetcode_url", label: "LeetCode", placeholder: "leetcode.com/u/your-name" },
] as const;

type ProfileLinks = Record<(typeof PROFILE_LINKS)[number]["key"], string>;

function toProfileLinks(s?: StudentSettings): ProfileLinks {
  return {
    linkedin_url: s?.linkedin_url ?? "",
    github_url: s?.github_url ?? "",
    leetcode_url: s?.leetcode_url ?? "",
  };
}

interface SettingsViewProps {
  isLightMode: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ isLightMode }) => {
  const { showToast } = useReminders();
  const { refreshDashboard } = useDashboardUI();
  const [links, setLinks] = useState<ProfileLinks>(toProfileLinks());
  const [roles, setRoles] = useState<CareerRoleItem[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [targetCgpa, setTargetCgpa] = useState("8.50");
  const [attendanceAlertThreshold, setAttendanceAlertThreshold] = useState("75");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getCareerRoles(), getStudentSettings()])
      .then(([rolesList, me]) => {
        if (!active) return;
        setRoles(rolesList);
        setLinks(toProfileLinks(me));
        setSelectedRoleId(
          me.target_role_id !== null && me.target_role_id !== undefined
            ? String(me.target_role_id)
            : ""
        );
        if (me.target_cgpa !== null && me.target_cgpa !== undefined) {
          setTargetCgpa(me.target_cgpa.toFixed(2));
        }
        if (
          me.attendance_alert_threshold !== null &&
          me.attendance_alert_threshold !== undefined
        ) {
          setAttendanceAlertThreshold(String(me.attendance_alert_threshold));
        }
      })
      .catch((err) => {
        console.warn("Failed to load settings:", err);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    const parsedCgpa = targetCgpa.trim() ? Number(targetCgpa) : null;
    if (
      parsedCgpa !== null &&
      (Number.isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10)
    ) {
      showToast("Target CGPA must be a number between 0 and 10.");
      return;
    }

    const parsedThreshold = Number(attendanceAlertThreshold);
    const parsedRoleId = selectedRoleId ? Number(selectedRoleId) : null;

    setIsSaving(true);
    try {
      const updated = await updateStudentSettings({
        target_role_id: parsedRoleId,
        target_cgpa: parsedCgpa,
        attendance_alert_threshold: parsedThreshold,
        linkedin_url: links.linkedin_url.trim() || null,
        github_url: links.github_url.trim() || null,
        leetcode_url: links.leetcode_url.trim() || null,
      });
      setLinks(toProfileLinks(updated));
      refreshDashboard();
      setSelectedRoleId(
        updated.target_role_id !== null && updated.target_role_id !== undefined
          ? String(updated.target_role_id)
          : ""
      );
      if (updated.target_cgpa !== null && updated.target_cgpa !== undefined) {
        setTargetCgpa(updated.target_cgpa.toFixed(2));
      }
      if (
        updated.attendance_alert_threshold !== null &&
        updated.attendance_alert_threshold !== undefined
      ) {
        setAttendanceAlertThreshold(String(updated.attendance_alert_threshold));
      }
      setIsSaved(true);
      showToast("Settings saved!");
      setTimeout(() => setIsSaved(false), 2000);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to save settings.";
      showToast(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setSelectedRoleId("");
    setTargetCgpa("8.50");
    setAttendanceAlertThreshold("75");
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
            Platform Settings &amp; Target Calibration
          </h2>
          <p
            className={`text-sm font-medium mt-1 ${
              isLightMode ? "text-[#5E6161]" : "text-zinc-400"
            }`}
          >
            Configure your target career path, CGPA goal, and attendance warning alert threshold.
          </p>
        </div>

        {/* Settings Form */}
        <div className="flex flex-col gap-6 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="target-career-role"
                className={`block text-xs font-bold uppercase tracking-wider mb-2 ${
                  isLightMode ? "text-zinc-700" : "text-zinc-300"
                }`}
              >
                Target Career Role
              </label>
              <select
                id="target-career-role"
                value={selectedRoleId}
                onChange={(e) => setSelectedRoleId(e.target.value)}
                disabled={isLoading}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-semibold focus:outline-none focus:border-[#D2F800] border transition-colors ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6] text-black"
                    : "bg-[#1A1D24] border-white/[0.08] text-white"
                }`}
              >
                <option value="">Auto-detect best match from resume</option>
                {roles.map((role) => (
                  <option key={role.id} value={String(role.id)}>
                    {role.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="target-graduation-cgpa"
                className={`block text-xs font-bold uppercase tracking-wider mb-2 ${
                  isLightMode ? "text-zinc-700" : "text-zinc-300"
                }`}
              >
                Target Graduation CGPA
              </label>
              <input
                id="target-graduation-cgpa"
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={targetCgpa}
                onChange={(e) => setTargetCgpa(e.target.value)}
                disabled={isLoading}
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
                htmlFor="attendance-alert-slider"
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
              id="attendance-alert-slider"
              type="range"
              min="75"
              max="90"
              step="1"
              value={attendanceAlertThreshold}
              onChange={(e) => setAttendanceAlertThreshold(e.target.value)}
              disabled={isLoading}
              className="w-full accent-[#D2F800] h-2 bg-zinc-700 rounded-lg cursor-pointer"
            />
          </div>

          {/* Profile Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PROFILE_LINKS.map(({ key, label, placeholder }) => (
              <div key={key}>
                <label
                  htmlFor={key}
                  className={`block text-xs font-bold uppercase tracking-wider mb-2 ${
                    isLightMode ? "text-zinc-700" : "text-zinc-300"
                  }`}
                >
                  {label}
                </label>
                <input
                  id={key}
                  type="text"
                  inputMode="url"
                  value={links[key]}
                  placeholder={placeholder}
                  onChange={(e) =>
                    setLinks((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  disabled={isLoading}
                  className={`w-full px-4 py-3 rounded-2xl text-xs font-semibold focus:outline-none focus:border-[#D2F800] border transition-colors placeholder:text-zinc-500 ${
                    isLightMode
                      ? "bg-[#F7FAF9] border-[#E1E8E6] text-black"
                      : "bg-[#1A1D24] border-white/[0.08] text-white"
                  }`}
                />
              </div>
            ))}
          </div>

          <Link
            href="/setup"
            className="self-start text-xs font-semibold text-[#D2F800] underline underline-offset-4"
          >
            Edit your semester, section and study hours
          </Link>

          {/* Planned Integrations */}
          <div className="pt-4 border-t border-white/[0.06]">
            <h3
              className={`text-sm font-bold mb-3 ${
                isLightMode ? "text-[#010101]" : "text-white"
              }`}
            >
              External Academic &amp; Code Integrations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                "University ERP",
                "GitHub Telemetry",
                "LeetCode / Codeforces",
              ].map((label) => (
                <div
                  key={label}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                    isLightMode
                      ? "bg-[#F7FAF9] border-[#E1E8E6]"
                      : "bg-[#1A1D24] border-white/[0.05]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-zinc-500" />
                    <span className="text-xs font-bold text-zinc-300">{label}</span>
                  </div>
                  <span className="text-[11px] text-zinc-500 font-semibold px-2 py-0.5 rounded-full bg-white/[0.04]">
                    Coming soon
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || isLoading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D2F800] text-black font-bold text-xs hover:bg-[#c3e600] transition-transform hover:scale-105 active:scale-95 shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isSaved ? (
                <Check className="w-4 h-4 stroke-[3]" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{isSaving ? "Saving..." : isSaved ? "Saved!" : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
