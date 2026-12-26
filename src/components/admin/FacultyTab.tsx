"use client";

import React, { useState } from "react";
import { UserPlus } from "lucide-react";
import { AdminFaculty, AdminOverview, createFaculty, setFacultyActive } from "@/lib/api/admin";
import { BUTTON, DataTable, Field, INPUT, PRIMARY_BUTTON } from "@/components/staff/ui";

export type RunAction = (action: () => Promise<AdminOverview>, done: string) => Promise<boolean>;

const EMPTY = { full_name: "", email: "", designation: "", department: "CSE", password: "" };

export function FacultyTab({
  faculty,
  isBusy,
  run,
}: {
  faculty: AdminFaculty[];
  isBusy: boolean;
  run: RunAction;
}) {
  const [form, setForm] = useState(EMPTY);
  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const added = await run(
      () => createFaculty(form),
      `Added ${form.full_name.trim()}. Give them their email and starting password.`
    );
    if (added) setForm(EMPTY);
  };

  const handleToggle = (f: AdminFaculty) => {
    if (f.isActive && !window.confirm(`Turn off ${f.name}'s account? They won't be able to sign in.`)) return;
    run(
      () => setFacultyActive(f.id, !f.isActive),
      `${f.name}'s account is ${f.isActive ? "off" : "on"}.`
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
        <Field label="Full name">
          <input required maxLength={120} value={form.full_name} onChange={set("full_name")} className={INPUT} />
        </Field>
        <Field label="College email">
          <input required type="email" value={form.email} onChange={set("email")} autoComplete="off" className={INPUT} />
        </Field>
        <Field label="Designation (optional)">
          <input maxLength={80} value={form.designation} onChange={set("designation")} className={INPUT} />
        </Field>
        <Field label="Department">
          <input required maxLength={80} value={form.department} onChange={set("department")} className={`${INPUT} w-24`} />
        </Field>
        <Field label="Starting password">
          <input
            required
            minLength={8}
            maxLength={64}
            value={form.password}
            onChange={set("password")}
            autoComplete="off"
            placeholder="8+ letters and numbers"
            className={INPUT}
          />
        </Field>
        <button type="submit" disabled={isBusy} className={PRIMARY_BUTTON}>
          <UserPlus className="w-4 h-4" /> Add faculty
        </button>
      </form>

      <DataTable headers={["Name", "Department", "Classes", "Account"]}>
        {faculty.map((f) => (
          <tr key={f.id}>
            <td>
              <span className="block font-semibold text-white">{f.name}</span>
              <span className="block text-zinc-500">
                {f.email}
                {f.designation ? ` · ${f.designation}` : ""}
              </span>
            </td>
            <td>{f.department}</td>
            <td className="tabular-nums">{f.classCount}</td>
            <td>
              <div className="flex items-center gap-3">
                <span className={`w-6 font-bold ${f.isActive ? "text-emerald-400" : "text-zinc-500"}`}>
                  {f.isActive ? "On" : "Off"}
                </span>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleToggle(f)}
                  aria-label={`Turn ${f.isActive ? "off" : "on"} ${f.name}`}
                  className={BUTTON}
                >
                  Turn {f.isActive ? "off" : "on"}
                </button>
              </div>
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
