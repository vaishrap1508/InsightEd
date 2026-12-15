"use client";

import React, { useState, useEffect } from "react";
import { TimeTrackingSession } from "@/types/dashboard";
import { Play, Pause, MoreVertical, Smartphone, Code2, Terminal } from "lucide-react";

interface TimeTrackingCardProps {
  initialSessions: TimeTrackingSession[];
}

export const TimeTrackingCard: React.FC<TimeTrackingCardProps> = ({
  initialSessions,
}) => {
  const [sessions, setSessions] = useState<TimeTrackingSession[]>(initialSessions);

  // Live ticking timer effect for any running session
  useEffect(() => {
    const interval = setInterval(() => {
      setSessions((prev) =>
        prev.map((s) =>
          s.isRunning ? { ...s, timeSeconds: s.timeSeconds + 1 } : s
        )
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleSession = (id: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isRunning: !s.isRunning } : s))
    );
  };

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  };

  const getSessionIcon = (key: TimeTrackingSession["iconKey"]) => {
    switch (key) {
      case "bank":
        return <Smartphone className="w-4 h-4 text-[#00E5FF]" />;
      case "figma":
        return (
          <svg className="w-4 h-4" viewBox="0 0 38 57" fill="none">
            <path d="M19 28.5C19 23.2533 23.2533 19 28.5 19C33.7467 19 38 23.2533 38 28.5C38 33.7467 33.7467 38 28.5 38C23.2533 38 19 33.7467 19 28.5Z" fill="#1ABCFE"/>
            <path d="M0 47.5C0 42.2533 4.25329 38 9.5 38H19V47.5C19 52.7467 14.7467 57 9.5 57C4.25329 57 0 52.7467 0 47.5Z" fill="#0ACF83"/>
            <path d="M19 0V19H28.5C33.7467 19 38 14.7467 38 9.5C38 4.25329 33.7467 0 28.5 0H19Z" fill="#FF7262"/>
            <path d="M0 9.5C0 14.7467 4.25329 19 9.5 19H19V0H9.5C4.25329 0 0 4.25329 0 9.5Z" fill="#F24E1E"/>
            <path d="M0 28.5C0 33.7467 4.25329 38 9.5 38H19V19H9.5C4.25329 19 0 23.2533 0 28.5Z" fill="#A259FF"/>
          </svg>
        );
      case "code":
        return <Code2 className="w-4 h-4 text-[#D2F800]" />;
      default:
        return <Terminal className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#14161C] border border-white/[0.07] p-6 shadow-card-dark transition-all duration-300 hover:border-white/[0.12] mt-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-4">
        <h3 className="text-base font-bold text-white tracking-tight">
          Time tracking
        </h3>
        <button
          className="text-zinc-500 hover:text-white transition-colors"
          title="More options"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      {/* Session Rows */}
      <div className="flex flex-col gap-3">
        {sessions.map((session) => (
          <div
            key={session.id}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-[#1A1D24] border border-white/[0.05] hover:border-white/[0.1] transition-all duration-200"
          >
            {/* Left: App icon and label */}
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/[0.06] border border-white/[0.08]"
                style={{ borderColor: `${session.colorHex}25` }}
              >
                {getSessionIcon(session.iconKey)}
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-zinc-500 font-medium">
                  {session.appName}
                </span>
                <span className="text-sm font-semibold text-white tracking-tight">
                  {session.title}
                </span>
              </div>
            </div>

            {/* Right: Digital clock and Play/Pause trigger */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold font-mono text-zinc-200 tracking-wider tabular-nums">
                {formatTime(session.timeSeconds)}
              </span>

              <button
                onClick={() => toggleSession(session.id)}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                  session.isRunning
                    ? "bg-[#D2F800] text-black shadow-[0_0_12px_rgba(210,248,0,0.4)]"
                    : "bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white"
                }`}
                title={session.isRunning ? "Pause" : "Start"}
              >
                {session.isRunning ? (
                  <Pause className="w-3 h-3 fill-black" />
                ) : (
                  <Play className="w-3 h-3 fill-zinc-300 translate-x-0.5" />
                )}
              </button>

              <button className="text-zinc-600 hover:text-zinc-300 transition-colors">
                <MoreVertical className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
