"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { requestSignupCode, useAuth } from "@/lib/auth";
import {
  ArrowLeft,
  Sparkles,
  Lock,
  ArrowRight,
  Mail,
  User,
  GraduationCap,
  Eye,
  EyeOff,
  Check,
  X,
} from "lucide-react";

const ROLL_REGEX = /^[A-Za-z0-9]{10}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const messageOf = (err: unknown) =>
  err instanceof Error ? err.message : "Something went wrong. Please try again.";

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

export default function SignupPage() {
  const router = useRouter();
  const { isLoggedIn, isLoaded, register } = useAuth();

  const [name, setName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [step, setStep] = useState<"details" | "code">("details");
  const [otp, setOtp] = useState("");
  const [codeEmail, setCodeEmail] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const hasJustRegistered = useRef(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const hasConfirm = confirmPassword.length > 0;
  const passwordsMatch = hasConfirm && password === confirmPassword;

  useEffect(() => {
    if (isLoaded && isLoggedIn && !hasJustRegistered.current) {
      router.replace("/dashboard");
    }
  }, [isLoggedIn, isLoaded, router]);

  const validateForm = (): string | null => {
    if (!name.trim()) return "Full name is required";

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return "Please enter a valid email address";
    }

    const cleanRoll = rollNo.trim().toUpperCase();
    if (cleanRoll && !ROLL_REGEX.test(cleanRoll)) {
      return "Roll number must be 10 characters (letters and digits only, e.g. 23E51A05D9)";
    }

    if (
      password.length < 8 ||
      password.length > 64 ||
      !/[A-Za-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      return "Password must be 8 to 64 characters with at least one letter and one number";
    }

    if (password !== confirmPassword) {
      return "Passwords do not match";
    }

    return null;
  };

  const payload = {
    full_name: name.trim(),
    roll_no: rollNo.trim().toUpperCase() || null,
    email: email.trim().toLowerCase(),
    password,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setNotice(null);
    // Back from fixing a detail: the code already sent to this address still works.
    if (codeEmail === payload.email) {
      setStep("code");
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestSignupCode(payload);
      setEmailSent(res.email_sent);
      setCodeEmail(payload.email);
      setOtp("");
      setStep("code");
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await requestSignupCode(payload);
      setEmailSent(res.email_sent);
      setOtp("");
      setNotice("We sent a new code. The old one no longer works.");
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      hasJustRegistered.current = true;
      await register(payload, otp.trim());
      router.push("/setup");
    } catch (err) {
      hasJustRegistered.current = false;
      setError(messageOf(err));
      setSubmitting(false);
    }
  };

  if (!isLoaded || isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0A0C0F] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#D2F800] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-zinc-400 font-mono tracking-wider">
            {isLoaded ? "Taking you in..." : "Checking session..."}
          </span>
        </div>
      </div>
    );
  }

  const isDuplicateEmailError =
    error?.toLowerCase().includes("already exists") ?? false;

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
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D2F800]/10 rounded-full blur-3xl pointer-events-none" />

          {step === "code" ? (
            <form onSubmit={handleVerify} className="space-y-5">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">Check your email</h1>
                <p className="text-sm text-zinc-400 mt-2 break-words">
                  {emailSent ? (
                    <>
                      We sent a 6-digit code to <strong className="text-white">{payload.email}</strong>. It
                      works for 10 minutes. Look in your spam folder too.
                    </>
                  ) : (
                    <>
                      This server can&apos;t send emails yet. The code for{" "}
                      <strong className="text-white">{payload.email}</strong> is in the backend terminal.
                    </>
                  )}
                </p>
              </div>

              <div>
                <label htmlFor="signup-otp" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  6-digit code
                </label>
                <input
                  id="signup-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  title="6 digits"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-lg tracking-[0.4em] tabular-nums focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {error}
                </p>
              )}
              {notice && (
                <p role="status" className="text-xs font-medium text-emerald-300">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-4 rounded-xl bg-[#D2F800] text-black font-extrabold text-sm hover:bg-[#c3e600] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
              >
                {submitting ? "Please wait..." : "Create account"}
              </button>
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setStep("details");
                    setError(null);
                  }}
                  className="hover:text-white"
                >
                  Change my details
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleResend}
                  className="hover:text-white"
                >
                  Send a new code
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="mb-6">
                <span className="px-3 py-1 rounded-full bg-[#D2F800]/10 border border-[#D2F800]/20 text-[#D2F800] text-[11px] font-mono uppercase tracking-wider inline-block mb-3">
                  Student Account
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight">Create Your Account</h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Use your college email if you have one, so your college details can be filled in for you.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <input
                        id="signup-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Vaishnavi Raparthy"
                        className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                      />
                      <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-roll"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Roll Number <span className="text-zinc-500 font-normal">(optional)</span>
                    </label>
                    <div className="relative">
                      <input
                        id="signup-roll"
                        type="text"
                        maxLength={10}
                        value={rollNo}
                        onChange={(e) => setRollNo(e.target.value.toUpperCase())}
                        placeholder="23E51A05D9"
                        className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm uppercase focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                      />
                      <GraduationCap className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-email"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      id="signup-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="23e51a05d9@hitam.org"
                      className="w-full px-4 py-3 pl-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                    />
                    <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        maxLength={64}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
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

                  <div>
                    <label
                      htmlFor="signup-confirm-password"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        maxLength={64}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full px-4 py-3 pl-10 pr-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#D2F800] focus:ring-1 focus:ring-[#D2F800] transition-all"
                      />
                      <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Password Strength Bar & Live Match Check */}
                {(password.length > 0 || hasConfirm) && (
                  <div className="space-y-1.5">
                    {password.length > 0 && (
                      <>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className={`h-1.5 rounded-full transition-colors ${
                                step <= strength.score ? strength.color : "bg-white/10"
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-zinc-400">
                          <span>Strength: {strength.label}</span>
                          <span>8–64 chars with letter &amp; number</span>
                        </div>
                      </>
                    )}
                    {hasConfirm && (
                      <div
                        className={`flex items-center gap-1.5 text-[11px] font-medium ${
                          passwordsMatch ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {passwordsMatch ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Passwords match</span>
                          </>
                        ) : (
                          <>
                            <X className="w-3.5 h-3.5" />
                            <span>Passwords do not match</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#D2F800] text-black font-extrabold text-sm shadow-[0_0_24px_-3px_rgba(210,248,0,0.35)] hover:bg-[#c3e600] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <span>{submitting ? "Sending code..." : "Email me a code"}</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>

                {error && (
                  <p role="alert" className="text-xs font-medium text-rose-400 pt-1 text-center">
                    {isDuplicateEmailError ? (
                      <>
                        An account with this email already exists.{" "}
                        <Link href="/login" className="text-[#D2F800] underline font-semibold">
                          Sign in instead?
                        </Link>
                      </>
                    ) : (
                      error
                    )}
                  </p>
                )}
              </form>

              <div className="mt-6 text-center text-xs text-zinc-400">
                Already registered?{" "}
                <Link href="/login" className="text-[#D2F800] font-semibold hover:underline">
                  Sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </main>

      <footer className="py-4 text-center text-[11px] text-zinc-600">
        InsightED Student Success Platform · Academic Year 2026–27
      </footer>
    </div>
  );
}
