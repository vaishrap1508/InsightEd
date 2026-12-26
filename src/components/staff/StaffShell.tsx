"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, LogOut, Sparkles } from "lucide-react";
import { homePath, logout, useAuth } from "@/lib/auth";

interface StaffShellProps {
  role: "faculty" | "admin";
  title: string;
  children: React.ReactNode;
}

/** Page frame for faculty and admin areas. Sends everyone else to their own home page. */
export function StaffShell({ role, title, children }: StaffShellProps) {
  const router = useRouter();
  const { user, isLoaded, isLoggedIn, logout: signOut } = useAuth();
  const home = homePath(user?.role);
  const isAllowed = user?.role === role;

  useEffect(() => {
    if (!isLoaded) return;
    if (!isLoggedIn) logout();
    else if (!isAllowed) router.replace(home);
  }, [isLoaded, isLoggedIn, isAllowed, home, router]);

  if (!isLoaded || !isAllowed) {
    return (
      <div className="min-h-screen bg-[#090A0E] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#D2F800] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090A0E] text-white">
      <header className="border-b border-white/[0.08] bg-[#0D0F13]">
        <div className="max-w-[1640px] mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Sparkles className="w-5 h-5 text-[#D2F800] shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-extrabold tracking-tight">{title}</p>
              <p className="text-xs text-zinc-400 truncate">{user.full_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs font-semibold">
            <Link
              href="/forgot-password"
              aria-label="Change password"
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5"
            >
              <KeyRound className="w-4 h-4" />
              <span className="hidden sm:inline">Change password</span>
            </Link>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-[1640px] mx-auto px-4 sm:px-8 py-6">{children}</main>
    </div>
  );
}
