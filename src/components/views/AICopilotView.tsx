"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { getAcademicSummary, getEnrolledSubjects } from "@/lib/api/dashboard";
import { AcademicSummary } from "@/types/student";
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
  badges?: string[];
}

function buildInitialMessages(firstName: string): ChatMessage[] {
  return [
    {
      id: "msg-1",
      sender: "ai",
      text: `Hello ${firstName}! I am your InsightED AI Success Copilot. I have real-time access to your academic transcripts, attendance logs, and resume ATS telemetry. How can I guide you today?`,
      timestamp: "10:14 AM",
      persona: "Academic Advisor",
      badges: ["Transcripts Synced", "ATS Calibrated"],
    },
    {
      id: "msg-2",
      sender: "user",
      text: "How can I ensure my cumulative CGPA crosses 9.00 by the end of this semester?",
      timestamp: "10:15 AM",
    },
    {
      id: "msg-3",
      sender: "ai",
      text: "Based on your registered credits and current cumulative CGPA:\n\n1. You need an SGPA of **9.40 or above** this semester.\n2. **The High-Yield Path**: Maintain strong marks in high-credit core subjects and elevate mid-term scores with assignment buffers.\n3. **Attendance Safety**: Keep each subject above the mandatory 75% university condonation threshold.",
      timestamp: "10:16 AM",
      persona: "Academic Advisor",
      badges: ["CGPA Simulation", "Action Plan"],
    },
  ];
}

interface AICopilotViewProps {
  isLightMode: boolean;
}

export const AICopilotView: React.FC<AICopilotViewProps> = ({ isLightMode }) => {
  const { user } = useAuth();
  const firstName = (user?.full_name || "Aarav Sharma").split(" ")[0] || "Student";

  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    buildInitialMessages(firstName)
  );
  const [inputQuery, setInputQuery] = useState("");
  const [summary, setSummary] = useState<AcademicSummary | null>(null);
  const [totalSafeBunks, setTotalSafeBunks] = useState<number | null>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m, i) =>
        i === 0
          ? {
              ...m,
              text: `Hello ${firstName}! I am your InsightED AI Success Copilot. I have real-time access to your academic transcripts, attendance logs, and resume ATS telemetry. How can I guide you today?`,
            }
          : m
      )
    );
  }, [firstName]);

  useEffect(() => {
    let active = true;
    Promise.all([getAcademicSummary(), getEnrolledSubjects()])
      .then(([sum, subs]) => {
        if (!active) return;
        setSummary(sum);
        const totalBunks = subs.reduce((acc, s) => {
          const b =
            s.safeBunkCount ??
            (s.totalClasses > 0
              ? Math.max(0, Math.floor(s.attendedClasses / 0.75 - s.totalClasses))
              : 0);
          return acc + b;
        }, 0);
        setTotalSafeBunks(totalBunks);
      })
      .catch((err) => {
        console.error("Failed to load AI Copilot telemetry:", err);
      });
    return () => {
      active = false;
    };
  }, []);

  const promptSuggestions = [
    "Simulate impact of O grade in Compilers",
    "Analyze resume for Google SWE intern drive",
    "How many safe bunks do I have left this week?",
    "Give me a 2-week Raft consensus project plan",
  ];

  const handleSendMessage = (textToSend?: string) => {
    const q = textToSend || inputQuery;
    if (!q.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: q,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");

    // Simulated responsive intelligence answer
    setTimeout(() => {
      let reply = "";
      if (q.toLowerCase().includes("resume") || q.toLowerCase().includes("google")) {
        reply =
          "Your current ATS score for Google SWE is **94/100**. Your single-column format is fully parsed. To reach 98%, incorporate metrics on latency reduction and add the missing 'gRPC' protocol keyword in your Distributed Systems project description.";
      } else if (q.toLowerCase().includes("safe bunk") || q.toLowerCase().includes("attendance")) {
        reply =
          "Your overall attendance is **88.4%**. You have **5 safe bunks** remaining in Distributed Systems, **8 in Machine Learning**, and **1 in Compilers**. Recommendation: Do not miss Compilers this Thursday.";
      } else {
        reply =
          "I have logged your request to your InsightED AI Copilot stream. Your semester projections indicate strong momentum—maintaining your current sprint tempo puts you in the top 4% of your engineering cohort.";
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: reply,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        persona: "Academic Advisor",
        badges: ["InsightED Dynamic Telemetry"],
      };

      setMessages((prev) => [...prev, aiMsg]);
    }, 700);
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
              Autonomous Academic Mentor
            </h2>
            <p
              className={`text-sm font-medium mt-1 ${
                isLightMode ? "text-[#5E6161]" : "text-zinc-400"
              }`}
            >
              Context-aware personal copilot trained on your curriculum, grades, syllabus, and dream career benchmarks.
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
          <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-4">
            {messages.map((m) => {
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

                    {m.badges && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-white/[0.05]">
                        {m.badges.map((b, idx) => (
                          <span
                            key={idx}
                            className="text-[9px] font-bold px-2 py-0.5 rounded bg-[#D2F800]/15 text-[#D2F800]"
                          >
                            ✓ {b}
                          </span>
                        ))}
                      </div>
                    )}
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
              placeholder="Ask anything about grades, ATS keywords, safe bunks, or system design..."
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
                Live Student Telemetry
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
                    {summary?.hasAcademicData === false
                      ? "No academic records yet"
                      : `${(summary?.cgpa ?? 8.74).toFixed(2)} / 10.0`}
                  </span>
                  <span className="text-xs text-[#D2F800]">
                    {summary?.hasAcademicData === false ? "—" : "Top 4%"}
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
                    {summary?.hasAcademicData === false
                      ? "No academic records yet"
                      : `${summary?.attendancePercent ?? 84.8}%`}
                  </span>
                  <span className="text-xs text-zinc-400">
                    {summary?.hasAcademicData === false
                      ? "—"
                      : (summary?.attendancePercent ?? 84.8) >= 75
                      ? ">75% Safe"
                      : "<75% Risk"}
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
                  <span className="text-[#D2F800]">94 / 100</span>
                  <span className="text-xs text-purple-400">Tier-1 Cleared</span>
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
                    {summary?.hasAcademicData === false
                      ? "No academic records yet"
                      : `${totalSafeBunks ?? 31} Classes`}
                  </span>
                  <span className="text-xs text-emerald-400">
                    {summary?.hasAcademicData === false ? "—" : "Zero Risk"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Context Status */}
          <div
            className={`p-3.5 rounded-2xl border flex items-center justify-between mt-4 ${
              isLightMode
                ? "bg-[#F7FAF9] border-[#E1E8E6] text-zinc-600"
                : "bg-[#1A1D24] border-white/[0.05] text-zinc-400"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold">Real-time Telemetry Synced</span>
            </div>
            <span className="text-[10px] font-mono text-zinc-500">Sem 6 Core</span>
          </div>
        </div>
      </div>
    </div>
  );
};
