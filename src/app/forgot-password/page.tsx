"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { forgotPassword, normalizeIdentifier, resetPassword } from "@/lib/auth";
import {
  ArrowLeft,
  Sparkles,
  Mail,
  Lock,
  KeyRound,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";

function getPasswordStrength(pw: string): {
  score: number;
  label: string;
  color: string;
} {
  if (!pw) return { score: 0, label: "", color: "bg-zinc-700" };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-400" };
  if (score === 3) return { score: 3, label: "Good", color: "bg-lime-400" };
  return { score: 4, label: "Strong", color: "bg-emerald-400" };
}

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"request" | "verify" | "done">("request");
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    const normalized = normalizeIdentifier(identifier);
    if (!normalized) {
      setError("Please enter your roll number or college email");
      return;
    }

    setIdentifier(normalized);
    setSubmitting(true);
    try {
      const res = await forgotPassword(normalized);
      setInfoMessage(res.message);
      setStep("verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send verification code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter the 6-digit verification code");
      return;
    }

    if (
      newPassword.length < 8 ||
      newPassword.length > 64 ||
      !/[A-Za-z]/.test(newPassword) ||
      !/\d/.test(newPassword)
    ) {
      setError("Password must be 8 to 64 characters with at least one letter and one number");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      const res = await resetPassword({
        identifier,
        otp: otp.trim(),
        new_password: newPassword,
      });
      setInfoMessage(res.message);
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired verification code.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0C0F] text-white flex flex-col justify-between selection:bg-[#D2F800] selection:text-black">
      {/* Top Bar */}
      <header className="px-6 py-6 md:px-12 flex items-center justify-between">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Sign In</span>
        </Link>
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[#D2F800]" />
          </div>
          <span className="font-extrabold text-sm tracking-tight">InsightED</span>
        </Link>
      </header>

      {/* Main Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-[#12151B] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D2F800]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="mb-6">
            <span className="px-3 py-1 rounded-full bg-[#D2F800]/10 border border-[#D2F800]/20 text-[#D2F800] text-[11px] font-mono uppercase tracking-wider inline-block mb-3">
              Account Recovery
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight">Reset Password</h1>
            <p className="text-xs text-zinc-400 mt-1">
              {step === "request"
                ? "Enter your roll number or college email to receive a 6-digit verification code."
                : step === "verify"
                ? "Enter the 6-digit code and choose a new password."
                : "Your password has been updated."}
            </p>
          </div>

          {step === "request" && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label
                  htmlFor="forgot-identifier"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  Roll number or college email
                </label>
                <div className="relative">
                  <input
                    id="forgot-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="23E51A05D9 or 23e51a05d9@hitam.org"
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                  />
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-4 rounded-xl bg-[#D2F800] text-black font-extrabold text-sm shadow-[0_0_24px_-3px_rgba(210,248,0,0.35)] hover:bg-[#c3e600] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{submitting ? "Sending code..." : "Send Verification Code"}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-400 pt-1 text-center">
                  {error}
                </p>
              )}
            </form>
          )}

          {step === "verify" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              {infoMessage && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 text-center">
                  {infoMessage}
                </div>
              )}

              <div>
                <label
                  htmlFor="reset-otp"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  6-Digit Verification Code
                </label>
                <div className="relative">
                  <input
                    id="reset-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm font-mono tracking-widest focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                  />
                  <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-password"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="reset-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    maxLength={64}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="8–64 chars, letter & number"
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

              {newPassword.length > 0 && (
                <div className="space-y-1">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((s) => (
                      <div
                        key={s}
                        className={`h-1.5 rounded-full transition-colors ${
                          s <= strength.score ? strength.color : "bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-zinc-400">
                    Strength: {strength.label}
                  </span>
                </div>
              )}

              <div>
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="reset-confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                  />
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-4 rounded-xl bg-[#D2F800] text-black font-extrabold text-sm shadow-[0_0_24px_-3px_rgba(210,248,0,0.35)] hover:bg-[#c3e600] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{submitting ? "Updating password..." : "Update Password"}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-400 pt-1 text-center">
                  {error}
                </p>
              )}
            </form>
          )}

          {step === "done" && (
            <div className="space-y-5 text-center py-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-emerald-300">
                {infoMessage || "Password updated. Please sign in."}
              </p>
              <Link
                href="/login"
                className="w-full py-3.5 px-4 rounded-xl bg-[#D2F800] text-black font-extrabold text-sm shadow-[0_0_24px_-3px_rgba(210,248,0,0.35)] hover:bg-[#c3e600] transition-all inline-flex items-center justify-center gap-2"
              >
                <span>Go to Sign In</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </Link>
            </div>
          )}
        </div>
      </main>

      <footer className="py-4 text-center text-[11px] text-zinc-600">
        InsightED Student Success Platform · Academic Year 2026–27
      </footer>
    </div>
  );
}
