"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  LoginRoleTab,
  SESSION_EXPIRED_MSG,
  normalizeIdentifier,
  useAuth,
} from "@/lib/auth";
import {
  ArrowLeft,
  Sparkles,
  Lock,
  ArrowRight,
  Mail,
  Eye,
  EyeOff,
  GraduationCap,
  Briefcase,
  Building2,
} from "lucide-react";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoggedIn, isLoaded, login } = useAuth();

  const [roleTab, setRoleTab] = useState<LoginRoleTab>("student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("expired") === "1") {
      setError(SESSION_EXPIRED_MSG);
    }
  }, [searchParams]);

  useEffect(() => {
    if (isLoaded && isLoggedIn) {
      router.replace("/dashboard");
    }
  }, [isLoggedIn, isLoaded, router]);

  const handleRoleSwitch = (nextRole: LoginRoleTab) => {
    setRoleTab(nextRole);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const normalized = normalizeIdentifier(identifier);
      setIdentifier(normalized);
      const res = await login(normalized, password, {
        roleTab,
        rememberMe,
      });
      // Redirect by role (/faculty when created, otherwise /dashboard)
      const dest = res.user.role === "faculty" ? "/dashboard" : "/dashboard";
      router.push(dest);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Incorrect email/roll number or password"
      );
      setSubmitting(false);
    }
  };

  if (!isLoaded || isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0A0C0F] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#D2F800] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-zinc-400 font-mono tracking-wider">
            {isLoaded ? "Redirecting to your dashboard..." : "Checking session..."}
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

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-[#12151B] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D2F800]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="mb-5">
            <span className="px-3 py-1 rounded-full bg-[#D2F800]/10 border border-[#D2F800]/20 text-[#D2F800] text-[11px] font-mono uppercase tracking-wider inline-block mb-3">
              {roleTab === "faculty" ? "Faculty Portal Access" : "Student Portal Access"}
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight">Welcome Back</h1>
            <p className="text-xs text-zinc-400 mt-1">
              Sign in with your email address or roll number.
            </p>
          </div>

          {/* Student / Faculty Toggle */}
          <div
            role="tablist"
            aria-label="Account role"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10 mb-5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === "student"}
              onClick={() => handleRoleSwitch("student")}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                roleTab === "student"
                  ? "bg-[#D2F800] text-black shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Student</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === "faculty"}
              onClick={() => handleRoleSwitch("faculty")}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                roleTab === "faculty"
                  ? "bg-[#D2F800] text-black shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Faculty</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                {roleTab === "faculty" ? "College email" : "Email or roll number"}
              </label>
              <div className="relative">
                <input
                  id="login-identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    roleTab === "faculty"
                      ? "faculty@insighted.demo"
                      : "you@gmail.com or 23E51A0599"
                  }
                  className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                />
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] text-[#D2F800]/80 hover:text-[#D2F800] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 pl-10 pr-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                />
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-white/[0.04] accent-[#D2F800] cursor-pointer"
                />
                <span>Remember me</span>
              </label>
              <span className="text-[11px] text-zinc-500">
                {rememberMe ? "7-day session" : "Browser session"}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-xl bg-[#D2F800] text-black font-extrabold text-sm shadow-[0_0_24px_-3px_rgba(210,248,0,0.35)] hover:bg-[#c3e600] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>
                {submitting
                  ? "Signing in..."
                  : roleTab === "faculty"
                  ? "Enter Faculty Portal"
                  : "Enter Student OS"}
              </span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>

            {error && (
              <p role="alert" className="text-xs font-medium text-rose-400 pt-1 text-center">
                {error}
              </p>
            )}
          </form>

          {/* TODO: Wire Google Workspace / college SAML SSO via GET /api/v1/auth/sso/{provider} */}
          <div className="mt-4 pt-4 border-t border-white/[0.06]">
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="w-full py-3 px-4 rounded-xl bg-white/[0.03] border border-white/[0.08] text-zinc-500 text-xs font-semibold flex items-center justify-center gap-2 cursor-not-allowed opacity-70"
            >
              <Building2 className="w-4 h-4 text-zinc-500" />
              <span>Continue with your organization (coming soon)</span>
            </button>
          </div>

          <div className="mt-5 text-center text-xs text-zinc-400">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-[#D2F800] font-semibold hover:underline">
              Create account
            </Link>
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-[11px] text-zinc-600">
        InsightED Student Success Platform · Academic Year 2026–27
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0C0F] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#D2F800] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
