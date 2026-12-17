"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { ArrowLeft, Sparkles, Lock, ArrowRight, ShieldCheck, Mail, User, GraduationCap } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const { isLoggedIn, isLoaded, register } = useAuth();

  const [name, setName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoaded && isLoggedIn) {
      router.replace("/dashboard");
    }
  }, [isLoggedIn, isLoaded, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await register({
        full_name: name,
        roll_no: rollNo,
        email,
        password,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create account. Please try again."
      );
      setSubmitting(false);
    }
  };

  // If already logged in, show minimal loader while redirecting
  if (!isLoaded || isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0A0C0F] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#D2F800] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-zinc-400 font-mono tracking-wider">
            {isLoaded ? "Redirecting to your student dashboard..." : "Checking session..."}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0C0F] text-white flex flex-col justify-between selection:bg-[#D2F800] selection:text-black">
      {/* Top Bar */}
      <header className="px-6 py-6 md:px-12 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Home</span>
        </Link>
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[#D2F800]" />
          </div>
          <span className="font-extrabold text-sm tracking-tight">InsightED</span>
        </Link>
      </header>

      {/* Main Registration Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg bg-[#12151B] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          {/* Subtle Glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D2F800]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="mb-6">
            <span className="px-3 py-1 rounded-full bg-[#D2F800]/10 border border-[#D2F800]/20 text-[#D2F800] text-[11px] font-mono uppercase tracking-wider inline-block mb-3">
              Institutional Onboarding
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight">Create Student Account</h1>
            <p className="text-xs text-zinc-400 mt-1">
              Connect your college profile to unlock automated academic telemetry and AI placement prep.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                  />
                  <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  University Roll Number
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="23E51A0599"
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                  />
                  <GraduationCap className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Official College Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav@insighted.demo"
                  className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                />
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                />
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2.5 text-xs text-zinc-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Synced with B.Tech CSE Semester 7 Curriculum</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-xl bg-[#D2F800] text-black font-extrabold text-sm shadow-[0_0_24px_-3px_rgba(210,248,0,0.35)] hover:bg-[#c3e600] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{submitting ? "Initializing OS..." : "Create Account & Launch OS"}</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>

            {error && (
              <p role="alert" className="text-xs font-medium text-rose-400 pt-1 text-center">
                {error}
              </p>
            )}
          </form>

          <div className="mt-6 text-center text-xs text-zinc-400">
            Already registered?{" "}
            <Link href="/login" className="text-[#D2F800] font-semibold hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-[11px] text-zinc-600">
        InsightED Student Success Platform · Academic Year 2026–27
      </footer>
    </div>
  );
}
