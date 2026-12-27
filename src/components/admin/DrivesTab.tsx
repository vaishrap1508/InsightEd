"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { createDrive, deleteDrive } from "@/lib/api/admin";
import { formatDriveDate, formatPackage, formatRules } from "@/lib/drives";
import { CompanyDrive } from "@/types/student";
import { DataTable, Field, INPUT, PRIMARY_BUTTON } from "@/components/staff/ui";
import type { RunAction } from "@/components/admin/FacultyTab";

const EMPTY = { company: "", role: "", packageLpa: "", minCgpa: "6", maxBacklogs: "0", date: "" };

function todayIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function DrivesTab({
  drives,
  isBusy,
  run,
}: {
  drives: CompanyDrive[];
  isBusy: boolean;
  run: RunAction;
}) {
  const [form, setForm] = useState(EMPTY);
  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const today = todayIso();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const added = await run(
      () =>
        createDrive({
          company: form.company,
          role: form.role,
          package_lpa: form.packageLpa ? Number(form.packageLpa) : null,
          min_cgpa: Number(form.minCgpa),
          max_backlogs: Number(form.maxBacklogs),
          drive_date: form.date,
        }),
      `Added ${form.company.trim()}. Students can see it in Career.`
    );
    if (added) setForm(EMPTY);
  };

  const handleDelete = (d: CompanyDrive) => {
    if (window.confirm(`Delete the ${d.company} drive?`))
      run(() => deleteDrive(d.id), `Deleted ${d.company}.`);
  };

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
        <Field label="Company">
          <input required maxLength={100} value={form.company} onChange={set("company")} className={INPUT} />
        </Field>
        <Field label="Job role">
          <input required maxLength={120} value={form.role} onChange={set("role")} className={INPUT} />
        </Field>
        <Field label="Package, LPA (optional)">
          <input type="number" step="any" min={0.1} max={500} value={form.packageLpa} onChange={set("packageLpa")} className={`${INPUT} w-36`} />
        </Field>
        <Field label="Minimum CGPA">
          <input required type="number" step="any" min={0} max={10} value={form.minCgpa} onChange={set("minCgpa")} className={`${INPUT} w-28`} />
        </Field>
        <Field label="Backlogs allowed">
          <input required type="number" min={0} max={60} value={form.maxBacklogs} onChange={set("maxBacklogs")} className={`${INPUT} w-28`} />
        </Field>
        <Field label="Drive date">
          <input required type="date" min={today} value={form.date} onChange={set("date")} className={`${INPUT} [color-scheme:dark]`} />
        </Field>
        <button type="submit" disabled={isBusy} className={PRIMARY_BUTTON}>
          <Plus className="w-4 h-4" /> Add drive
        </button>
      </form>

      {drives.length === 0 ? (
        <p className="p-10 rounded-[28px] border border-dashed border-white/10 text-center text-sm font-bold">
          No company drives yet
        </p>
      ) : (
        <DataTable headers={["Company", "Date", "Package", "Who can apply", "Delete"]}>
          {drives.map((d) => (
            <tr key={d.id}>
              <td>
                <span className="block font-semibold text-white">{d.company}</span>
                <span className="block text-zinc-500">{d.role}</span>
              </td>
              <td className="whitespace-nowrap">
                {formatDriveDate(d.driveDate)}
                {d.driveDate < today && <span className="block text-zinc-500">Over, hidden from students</span>}
              </td>
              <td className="whitespace-nowrap">{formatPackage(d)}</td>
              <td>{formatRules(d)}</td>
              <td>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDelete(d)}
                  aria-label={`Delete ${d.company}`}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 disabled:opacity-40"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
