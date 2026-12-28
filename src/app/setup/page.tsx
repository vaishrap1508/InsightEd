"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Lock } from "lucide-react";
import { getCareerRoles, getStudentSettings, saveStudentDetails } from "@/lib/api/career";
import { homePath, logout, updateStoredUser, useAuth } from "@/lib/auth";
import { CareerRoleItem, StudentSettings } from "@/types/student";
import { errorText, Field, INPUT, NoticeBox, PRIMARY_BUTTON } from "@/components/staff/ui";

const BRANCHES = [
  "CSE",
  "CSE (AI & ML)",
  "CSE (Data Science)",
  "CSE (Cyber Security)",
  "IT",
  "ECE",
  "EEE",
  "Mechanical",
  "Civil",
  "Other",
];
const YEARS = ["1st", "2nd", "3rd", "4th"];
const EMPTY = {
  rollNo: "",
  branch: "",
  batch: "",
  semester: "",
  section: "",
  studyHours: "",
  targetRole: "",
  targetCgpa: "",
  linkedin: "",
  github: "",
};
type Form = typeof EMPTY;

function toForm(me: StudentSettings): Form {
  const text = (v: string | number | null | undefined) => (v === null || v === undefined ? "" : String(v));
  const isLocked = (field: string) => me.locked_fields.includes(field);
  // On the first visit, only show values that came from the roll number or the college, not defaults.
  const isKnown = !me.needs_setup || Boolean(me.roll_no);
  return {
    rollNo: text(me.roll_no),
    branch: isKnown || isLocked("branch") ? text(me.branch) : "",
    batch: isKnown || isLocked("batch_year") ? text(me.batch_year) : "",
    semester: !me.needs_setup || isLocked("current_semester") ? text(me.current_semester) : "",
    section: text(me.section),
    studyHours: text(me.weekly_study_hours),
    targetRole: text(me.target_role_id),
    targetCgpa: text(me.target_cgpa),
    linkedin: text(me.linkedin_url),
    github: text(me.github_url),
  };
}

export default function SetupPage() {
  const router = useRouter();
  const { user, isLoaded, isLoggedIn } = useAuth();
  const home = homePath(user?.role);
  const isStudent = isLoggedIn && home === "/dashboard";

  const [me, setMe] = useState<StudentSettings | null>(null);
  const [roles, setRoles] = useState<CareerRoleItem[]>([]);
  const [form, setForm] = useState<Form>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isLoggedIn) {
      logout();
      return;
    }
    if (!isStudent) {
      router.replace(home);
      return;
    }
    let active = true;
    getStudentSettings()
      .then((data) => {
        if (!active) return;
        setMe(data);
        setForm(toForm(data));
      })
      .catch((err) => active && setError(errorText(err)));
    // The target role is optional, so the form still works without the list.
    getCareerRoles()
      .then((list) => active && setRoles(list))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isLoaded, isLoggedIn, isStudent, home, router]);

  const set =
    (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { value } = e.target;
      setForm((f) => ({ ...f, [key]: value }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const saved = await saveStudentDetails({
        roll_no: form.rollNo.trim() || null,
        branch: form.branch,
        batch_year: Number(form.batch),
        current_semester: Number(form.semester),
        section: form.section.trim() || null,
        weekly_study_hours: Number(form.studyHours),
        target_role_id: form.targetRole ? Number(form.targetRole) : null,
        target_cgpa: form.targetCgpa ? Number(form.targetCgpa) : null,
        linkedin_url: form.linkedin.trim() || null,
        github_url: form.github.trim() || null,
      });
      updateStoredUser({ roll_no: saved.roll_no });
      router.push("/dashboard");
    } catch (err) {
      setError(errorText(err));
      setIsSaving(false);
    }
  };

  if (!me) {
    return (
      <div className="min-h-screen bg-[#090A0E] text-white flex flex-col items-center justify-center gap-4 p-6">
        {error ? (
          <>
            <NoticeBox notice={{ kind: "error", lines: [error] }} />
            <button type="button" onClick={() => window.location.reload()} className={PRIMARY_BUTTON}>
              Try again
            </button>
          </>
        ) : (
          <Loader2 className="w-6 h-6 animate-spin text-[#D2F800]" aria-label="Loading" />
        )}
      </div>
    );
  }

  const isFirstTime = me.needs_setup;
  const isLocked = (field: string) => me.locked_fields.includes(field);
  const lockable = (field: string) =>
    `${INPUT} w-full disabled:opacity-60 disabled:cursor-not-allowed ${isLocked(field) ? "border-dashed" : ""}`;
  const thisYear = new Date().getFullYear();
  const batches = Array.from({ length: 8 }, (_, i) => String(thisYear - i));
  if (form.batch && !batches.includes(form.batch)) batches.push(form.batch);
  const branches =
    form.branch && !BRANCHES.includes(form.branch) ? [form.branch, ...BRANCHES] : BRANCHES;

  return (
    <div className="min-h-screen bg-[#090A0E] text-white px-4 py-10">
      <main className="mx-auto w-full max-w-2xl">
        <h1 className="text-2xl font-extrabold tracking-tight">
          {isFirstTime ? `Welcome, ${me.full_name.split(" ")[0]}` : "Your details"}
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          {isFirstTime
            ? "Check these details so your dashboard is right. Your teachers add marks and attendance, and your college adds your CGPA."
            : "Update these when you move to a new semester or your study hours change."}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-8">
          <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <legend className="mb-4 text-sm font-bold">Your course</legend>
            {me.locked_fields.length > 0 && (
              <p className="sm:col-span-2 flex items-center gap-2 text-xs text-zinc-400">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                Greyed-out details were set by your college. If one is wrong, ask your college admin.
              </p>
            )}
            {me.roll_no ? (
              <Field label="Roll number">
                <input value={me.roll_no} disabled className={`${INPUT} w-full opacity-60`} />
              </Field>
            ) : (
              <Field label="Roll number (teachers need it to add you to classes)">
                <input
                  value={form.rollNo}
                  onChange={set("rollNo")}
                  maxLength={10}
                  pattern="[A-Za-z0-9]{10}"
                  title="10 letters and digits, like 23E51A05D9"
                  placeholder="23E51A05D9"
                  className={`${INPUT} w-full uppercase placeholder:normal-case`}
                />
              </Field>
            )}
            <Field label="Branch">
              <select required value={form.branch} onChange={set("branch")} disabled={isLocked("branch")} className={lockable("branch")}>
                <option value="" disabled>Choose your branch</option>
                {branches.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>
            <Field label="Batch">
              <select required value={form.batch} onChange={set("batch")} disabled={isLocked("batch_year")} className={lockable("batch_year")}>
                <option value="" disabled>Choose your batch</option>
                {batches.map((y) => (
                  <option key={y} value={y}>{`${y}–${Number(y) + 4}`}</option>
                ))}
              </select>
            </Field>
            <Field label="Semester">
              <select required value={form.semester} onChange={set("semester")} disabled={isLocked("current_semester")} className={lockable("current_semester")}>
                <option value="" disabled>Choose your semester</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>{`Semester ${n} (${YEARS[Math.ceil(n / 2) - 1]} year)`}</option>
                ))}
              </select>
            </Field>
            <Field label="Section (leave blank if you don't have one)">
              <input
                value={form.section}
                onChange={set("section")}
                disabled={isLocked("section")}
                maxLength={5}
                pattern="[A-Za-z0-9]{1,5}"
                title="Up to 5 letters or digits, like C"
                placeholder="C"
                className={`${lockable("section")} uppercase`}
              />
            </Field>
          </fieldset>

          <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <legend className="mb-4 text-sm font-bold">Study and goals</legend>
            <Field label="Hours you study each week, outside class">
              <input required type="number" min={0} max={100} step="any" value={form.studyHours} onChange={set("studyHours")} placeholder="10" className={`${INPUT} w-full`} />
            </Field>
            <Field label="Target CGPA (optional)">
              <input type="number" min={0} max={10} step="any" value={form.targetCgpa} onChange={set("targetCgpa")} placeholder="8.5" className={`${INPUT} w-full`} />
            </Field>
            <Field label="Job you're aiming for (optional)">
              <select value={form.targetRole} onChange={set("targetRole")} className={`${INPUT} w-full`}>
                <option value="">Not sure yet</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            </Field>
          </fieldset>

          <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <legend className="mb-4 text-sm font-bold">Links (optional)</legend>
            <Field label="LinkedIn">
              <input inputMode="url" maxLength={255} value={form.linkedin} onChange={set("linkedin")} placeholder="linkedin.com/in/your-name" className={`${INPUT} w-full`} />
            </Field>
            <Field label="GitHub">
              <input inputMode="url" maxLength={255} value={form.github} onChange={set("github")} placeholder="github.com/your-name" className={`${INPUT} w-full`} />
            </Field>
          </fieldset>

          <NoticeBox notice={error ? { kind: "error", lines: [error] } : null} />

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => (isFirstTime ? logout() : router.push("/dashboard/settings"))}
              className="text-xs font-semibold text-zinc-400 hover:text-white"
            >
              {isFirstTime ? "Sign out" : "Cancel"}
            </button>
            <button type="submit" disabled={isSaving} className={PRIMARY_BUTTON}>
              {isSaving ? "Saving..." : isFirstTime ? "Go to my dashboard" : "Save"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
