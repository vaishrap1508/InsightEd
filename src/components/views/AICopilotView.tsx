"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { getAcademicSummary, getEnrolledSubjects } from "@/lib/api/dashboard";
import { getLatestResume, getStudentSettings } from "@/lib/api/career";
import { AdvisorData, advisorReply, safeBunks } from "@/lib/advisorReplies";
import {
  Sparkles,
  Send,
  Bot,
  User,
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  persona?: string;
}

function timeNow(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function buildGreeting(firstName: string): ChatMessage {
  return {
    id: "greeting",
    sender: "ai",
    text: `Hello ${firstName}! I can answer questions about your attendance, CGPA target, mid marks and resume, using your InsightED records.`,
    timestamp: "",
    persona: "Academic Advisor",
  };
}

const EMPTY_DATA: AdvisorData = {
  summary: null,
  subjects: [],
  resume: null,
  settings: null,
};

interface AICopilotViewProps {
  isLightMode: boolean;
}

export const AICopilotView: React.FC<AICopilotViewProps> = ({ isLightMode }) => {
  const { user } = useAuth();
  const firstName = (user?.full_name || "Student").split(" ")[0];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState("");
  const [data, setData] = useState<AdvisorData>(EMPTY_DATA);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      getAcademicSummary(),
      getEnrolledSubjects(),
      getLatestResume(),
      getStudentSettings(),
    ]).then(([summary, subjects, resume, settings]) => {
      if (!active) return;
      setData({
        summary: summary.status === "fulfilled" ? summary.value : null,
        subjects: subjects.status === "fulfilled" ? subjects.value : [],
        resume: resume.status === "fulfilled" ? resume.value.resume : null,
        settings: settings.status === "fulfilled" ? settings.value : null,
      });
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // Keep the newest answer in view without scrolling the whole page
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (messages.length === 0) return;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const { summary, subjects, resume } = data;
  const hasRecords = subjects.some((s) => s.totalClasses > 0);
  const emptyLabel = isLoading ? "Loading..." : "No records yet";
  const totalSafeBunks = subjects.reduce((sum, s) => sum + safeBunks(s), 0);
  const subjectsBelow75 = subjects.filter(
    (s) => s.totalClasses > 0 && s.attendancePercent < 75
  ).length;

  const promptSuggestions = [
    "How many classes can I safely miss?",
    "What SGPA do I need for my target CGPA?",
    "Which subjects have my lowest marks?",
    "How can I improve my resume score?",
  ];

  const handleSendMessage = (textToSend?: string) => {
    const q = (textToSend || inputQuery).trim();
    if (!q || isLoading) return;

    const stamp = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `usr-${stamp}`, sender: "user", text: q, timestamp: timeNow() },
      {
        id: `ai-${stamp}`,
        sender: "ai",
        text: advisorReply(q, data),
        timestamp: timeNow(),
        persona: "Academic Advisor",
      },
    ]);
    setInputQuery("");
  };

  return (
    <div className="flex flex-col gap-6 mt-6 animate-fade-in">
      {/* Top Banner */}
      <div
        className={`rounded-[28px] p-6 lg:p-8 border shadow-card-dark transition-colors duration-300 ${
          isLightMode
            ? "bg-white border-[#E1E8E6]"
            : "bg-[#14161C] border-white/[0.07]"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2
              className={`text-2xl lg:text-3xl font-extrabold tracking-tight ${
                isLightMode ? "text-[#010101]" : "text-white"
              }`}
            >
              Academic Advisor
            </h2>
            <p
              className={`text-sm font-medium mt-1 ${
                isLightMode ? "text-[#5E6161]" : "text-zinc-400"
              }`}
            >
              Quick answers worked out from your own attendance, marks and resume.
            </p>
          </div>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chat Stream (8 cols) */}
        <div
          className={`lg:col-span-8 rounded-[28px] p-6 border shadow-card-dark flex flex-col justify-between h-[580px] ${
            isLightMode
              ? "bg-white border-[#E1E8E6]"
              : "bg-[#14161C] border-white/[0.07]"
          }`}
        >
          {/* Scrollable Message List */}
          <div ref={listRef} className="flex-1 overflow-y-auto pr-2 flex flex-col gap-4">
            {[buildGreeting(firstName), ...messages].map((m) => {
              const isAi = m.sender === "ai";
              return (
                <div
                  key={m.id}
                  className={`flex gap-3 max-w-[88%] ${
                    isAi ? "self-start" : "self-end flex-row-reverse"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isAi
                        ? "bg-[#D2F800] text-black font-black"
                        : "bg-white/10 text-white"
                    }`}
                  >
                    {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                      isAi
                        ? isLightMode
                          ? "bg-[#F4F7F6] text-[#010101] border border-[#E1E8E6]"
                          : "bg-[#1A1D24] text-zinc-200 border border-white/[0.06]"
                        : "bg-[#5843E4] text-white"
                    }`}
                  >
                    {isAi && m.persona && (
                      <div className="flex items-center gap-2 mb-1.5 pb-1 border-b border-white/[0.05]">
                        <span className="text-[10px] font-bold text-[#D2F800] uppercase tracking-wider">
                          {m.persona}
                        </span>
                        <span className="text-[10px] text-zinc-500">{m.timestamp}</span>
                      </div>
                    )}
                    {m.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex items-center gap-2 overflow-x-auto py-3 no-scrollbar border-t border-white/[0.05]">
            {promptSuggestions.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p)}
                className={`text-[11px] font-semibold px-3 py-1.5 rounded-full whitespace-nowrap transition-colors border ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6] text-zinc-700 hover:bg-[#D2F800] hover:text-black"
                    : "bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:bg-[#D2F800] hover:text-black"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="pt-2 flex items-center gap-2">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Ask about attendance, CGPA, marks or your resume..."
              className={`flex-1 px-4 py-3 rounded-2xl text-xs font-medium focus:outline-none focus:border-[#D2F800] border transition-colors ${
                isLightMode
                  ? "bg-[#F7FAF9] border-[#E1E8E6] text-black"
                  : "bg-[#1A1D24] border-white/[0.08] text-white"
              }`}
            />
            <button
              onClick={() => handleSendMessage()}
              className="w-11 h-11 rounded-2xl bg-[#D2F800] text-black flex items-center justify-center hover:bg-[#c3e600] transition-transform hover:scale-105 active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Context Telemetry Panel (4 cols) */}
        <div
          className={`lg:col-span-4 rounded-[28px] p-6 lg:p-8 border shadow-card-dark flex flex-col justify-between h-[580px] ${
            isLightMode
              ? "bg-white border-[#E1E8E6]"
              : "bg-[#14161C] border-white/[0.07]"
          }`}
        >
          <div>
            <div className="flex items-center gap-2 pb-4 border-b border-white/[0.06]">
              <Sparkles className="w-4 h-4 text-[#D2F800]" />
              <h3
                className={`text-base font-bold tracking-tight ${
                  isLightMode ? "text-[#010101]" : "text-white"
                }`}
              >
                Your Snapshot
              </h3>
            </div>

            <div className="flex flex-col gap-3.5 mt-4">
              <div
                className={`p-3.5 rounded-2xl border ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.05]"
                }`}
              >
                <span className="text-zinc-500 text-xs">Current Cumulative CGPA</span>
                <div className="text-xl font-extrabold text-white mt-0.5 flex items-baseline justify-between">
                  <span className={isLightMode ? "text-black" : "text-white"}>
                    {summary?.cgpa ? `${summary.cgpa.toFixed(2)} / 10.0` : emptyLabel}
                  </span>
                  <span className="text-xs text-[#D2F800]">
                    {data.settings?.target_cgpa
                      ? `Target ${data.settings.target_cgpa.toFixed(2)}`
                      : ""}
                  </span>
                </div>
              </div>

              <div
                className={`p-3.5 rounded-2xl border ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.05]"
                }`}
              >
                <span className="text-zinc-500 text-xs">Attendance Compliance</span>
                <div className="text-xl font-extrabold text-white mt-0.5 flex items-baseline justify-between">
                  <span className="text-emerald-400">
                    {hasRecords ? `${summary?.attendancePercent ?? 0}%` : emptyLabel}
                  </span>
                  <span className="text-xs text-zinc-400">
                    {!hasRecords
                      ? ""
                      : (summary?.attendancePercent ?? 0) >= 75
                      ? "Above 75%"
                      : "Below 75%"}
                  </span>
                </div>
              </div>

              <div
                className={`p-3.5 rounded-2xl border ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.05]"
                }`}
              >
                <span className="text-zinc-500 text-xs">ATS Resume Readiness</span>
                <div className="text-xl font-extrabold text-white mt-0.5 flex items-baseline justify-between">
                  <span className="text-[#D2F800]">
                    {resume
                      ? `${resume.ats_score} / 100`
                      : isLoading
                      ? "Loading..."
                      : "No resume yet"}
                  </span>
                  <span className="text-xs text-purple-400">
                    {resume?.target_role_title ?? ""}
                  </span>
                </div>
              </div>

              <div
                className={`p-3.5 rounded-2xl border ${
                  isLightMode
                    ? "bg-[#F7FAF9] border-[#E1E8E6]"
                    : "bg-[#1A1D24] border-white/[0.05]"
                }`}
              >
                <span className="text-zinc-500 text-xs">Safe Bunks Remaining</span>
                <div className="text-xl font-extrabold text-white mt-0.5 flex items-baseline justify-between">
                  <span className={isLightMode ? "text-black" : "text-white"}>
                    {hasRecords ? `${totalSafeBunks} Classes` : emptyLabel}
                  </span>
                  <span
                    className={`text-xs ${
                      subjectsBelow75 > 0 ? "text-amber-400" : "text-emerald-400"
                    }`}
                  >
                    {hasRecords ? `${subjectsBelow75} subjects below 75%` : ""}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
