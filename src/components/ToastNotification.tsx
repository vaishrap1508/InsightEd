"use client";

import React from "react";
import { useReminders } from "@/context/RemindersContext";
import { CheckCircle2, X } from "lucide-react";

export const ToastNotification: React.FC = () => {
  const { toast, hideToast } = useReminders();

  if (!toast?.visible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#14161C] border border-[#D2F800]/40 shadow-[0_10px_30px_rgba(0,0,0,0.8),0_0_20px_rgba(210,248,0,0.15)] text-white text-xs font-semibold animate-in fade-in slide-in-from-bottom-4 duration-200">
      <CheckCircle2 className="w-4 h-4 text-[#D2F800] shrink-0" />
      <span className="text-zinc-100 tracking-tight">{toast.message}</span>
      <button
        onClick={hideToast}
        className="ml-2 text-zinc-500 hover:text-white p-1 rounded-md transition-colors"
        title="Dismiss"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

