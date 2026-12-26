"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, Loader2, Save, Trash2, Upload, UserPlus } from "lucide-react";
import {
  addStudents,
  ClassDetail,
  ClassSummary,
  getClass,
  getClasses,
  removeStudent,
  saveRecords,
} from "@/lib/api/faculty";
import {
  attendancePercent,
  buildClassCsv,
  cellError,
  Draft,
  isChanged,
  readClassCsv,
  RECORD_FIELDS,
  RecordField,
  toDraft,
  toRecord,
} from "@/lib/classRecords";

type Drafts = Record<number, Draft>;
type Notice = { kind: "ok" | "error"; lines: string[] };

const RISK_STYLES = {
  low: "bg-emerald-500/15 text-emerald-400",
  medium: "bg-amber-500/15 text-amber-400",
  high: "bg-rose-500/15 text-rose-400",
};

const BUTTON =
  "inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-semibold text-zinc-200 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed";
const INPUT =
  "rounded-xl bg-[#1A1D24] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D2F800]";

const errorText = (err: unknown) =>
  err instanceof Error ? err.message : "Something went wrong. Please try again.";
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function FacultyPage() {
  const [classes, setClasses] = useState<ClassSummary[] | null>(null);
  const [detail, setDetail] = useState<ClassDetail | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  // Only rows the user has touched; every other row shows its saved values.
  const [drafts, setDrafts] = useState<Drafts>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [rollInput, setRollInput] = useState("");
  const [heldInput, setHeldInput] = useState({ theory_held: "", lab_held: "" });
  const fileRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef(0);

  const openClass = useCallback(async (id: number) => {
    const request = ++requestRef.current;
    setSelectedId(id);
    setDetail(null);
    setDrafts({});
    setNotice(null);
    setHeldInput({ theory_held: "", lab_held: "" });
    try {
      const next = await getClass(id);
      if (request === requestRef.current) setDetail(next);
    } catch (err) {
      if (request === requestRef.current) setNotice({ kind: "error", lines: [errorText(err)] });
    }
  }, []);

  useEffect(() => {
    let active = true;
    getClasses()
      .then((list) => {
        if (!active) return;
        setClasses(list);
        if (list.length > 0) openClass(list[0].id);
      })
      .catch((err) => {
        if (active) setNotice({ kind: "error", lines: [errorText(err)] });
      });
    return () => {
      active = false;
    };
  }, [openClass]);

  const fields = useMemo(
    () => RECORD_FIELDS.filter((f) => !f.lab || detail?.hasLab),
    [detail?.hasLab]
  );
  const students = useMemo(() => detail?.students ?? [], [detail]);
  const changed = useMemo(
    () => students.filter((s) => drafts[s.studentId] && isChanged(drafts[s.studentId], s)),
    [students, drafts]
  );
  const invalidCount = changed.filter((s) =>
    fields.some((f) => cellError(f, drafts[s.studentId]))
  ).length;
  const hasChanges = changed.length > 0;

  useEffect(() => {
    if (!hasChanges) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges]);

  const applyDetail = (next: ClassDetail) => {
    setDetail(next);
    setClasses(
      (prev) =>
        prev?.map((c) => (c.id === next.id ? { ...c, studentCount: next.studentCount } : c)) ?? null
    );
  };

  /** Merge values into the given rows without touching the rest of the table. */
  const mergeDrafts = (updates: Map<number, Partial<Draft>>) =>
    setDrafts((prev) => {
      const next = { ...prev };
      for (const s of students) {
        const values = updates.get(s.studentId);
        if (values) next[s.studentId] = { ...(prev[s.studentId] ?? toDraft(s)), ...values };
      }
      return next;
    });

  const run = async (action: () => Promise<void>) => {
    setIsBusy(true);
    setNotice(null);
    try {
      await action();
    } catch (err) {
      setNotice({ kind: "error", lines: [errorText(err)] });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSelect = (id: number) => {
    if (id === selectedId) return;
    if (hasChanges && !window.confirm("Leave this class? Unsaved changes will be lost.")) return;
    openClass(id);
  };

  const handleSave = () =>
    run(async () => {
      if (!detail) return;
      const count = changed.length;
      const result = await saveRecords(
        detail.id,
        changed.map((s) => ({ student_id: s.studentId, ...toRecord(drafts[s.studentId]) }))
      );
      applyDetail(result);
      setDrafts({});
      setNotice({
        kind: "ok",
        lines: [
          result.riskUpdated
            ? `Saved ${plural(count, "student")}. Risk predictions updated.`
            : `Saved ${plural(count, "student")}. Risk predictions couldn't be updated right now.`,
        ],
      });
    });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const rolls = rollInput.split(/[\s,;]+/).filter(Boolean);
    if (!detail || rolls.length === 0) return;
    if (rolls.length > 100) {
      setNotice({ kind: "error", lines: ["Add up to 100 roll numbers at a time."] });
      return;
    }
    run(async () => {
      const result = await addStudents(detail.id, rolls);
      applyDetail(result);
      setRollInput(result.problems.map((p) => p.rollNo).join(", "));
      setNotice({
        kind: result.problems.length ? "error" : "ok",
        lines: [
          `Added ${plural(result.added.length, "student")}.`,
          ...result.problems.map((p) => `${p.rollNo}: ${p.reason}`),
        ],
      });
    });
  };

  const handleRemove = (studentId: number, name: string) => {
    if (!detail || !window.confirm(`Remove ${name} from this class?`)) return;
    run(async () => {
      applyDetail(await removeStudent(detail.id, studentId));
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[studentId];
        return next;
      });
      setNotice({ kind: "ok", lines: [`Removed ${name}.`] });
    });
  };

  const handleSetHeld = () => {
    const values: Partial<Draft> = {};
    if (heldInput.theory_held.trim()) values.theory_held = heldInput.theory_held.trim();
    if (heldInput.lab_held.trim()) values.lab_held = heldInput.lab_held.trim();
    mergeDrafts(new Map(students.map((s) => [s.studentId, values])));
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again
    if (!file) return;
    try {
      const { updates, notes } = readClassCsv(await file.text(), students, fields);
      mergeDrafts(updates);
      setNotice({
        kind: notes.length ? "error" : "ok",
        lines: [
          `Filled in ${plural(updates.size, "student")} from ${file.name}. Check the table, then save.`,
          ...notes,
        ],
      });
    } catch (err) {
      setNotice({ kind: "error", lines: [errorText(err)] });
    }
  };

  const handleDownload = () => {
    if (!detail) return;
    const blob = new Blob(["\uFEFF" + buildClassCsv(students, drafts, fields)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${detail.subjectCode}-section-${detail.section}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  /** Enter moves down the column, like a spreadsheet. */
  const handleKeyDown = (e: React.KeyboardEvent, rowIndex: number, key: RecordField) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    document.getElementById(`cell-${rowIndex + 1}-${key}`)?.focus();
  };

  if (classes?.length === 0) {
    return (
      <div className="p-10 rounded-[28px] border border-dashed border-white/10 text-center">
        <p className="text-sm font-bold">No classes assigned to you yet</p>
        <p className="text-xs text-zinc-400 mt-1">Ask your administrator to assign your subjects.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Marks &amp; Attendance</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Pick a class, fill in the table and save. Students see the changes on their dashboard.
        </p>
      </div>

      {/* Class picker */}
      <div className="flex gap-3 overflow-x-auto pb-1" role="group" aria-label="Your classes">
        {classes?.map((c) => (
          <button
            key={c.id}
            type="button"
            disabled={isBusy}
            aria-pressed={c.id === selectedId}
            onClick={() => handleSelect(c.id)}
            className={`shrink-0 text-left px-4 py-3 rounded-2xl border transition-colors ${
              c.id === selectedId
                ? "bg-[#D2F800] text-black border-[#D2F800]"
                : "bg-[#14161C] border-white/[0.08] hover:border-white/25"
            }`}
          >
            <span className="block text-sm font-bold">{c.subjectName}</span>
            <span className="block text-xs opacity-70 mt-0.5">
              {c.subjectCode} · Section {c.section} · {plural(c.studentCount, "student")}
            </span>
          </button>
        ))}
      </div>

      {notice && (
        <div
          role={notice.kind === "error" ? "alert" : "status"}
          className={`px-4 py-3 rounded-2xl border text-xs font-medium ${
            notice.kind === "ok"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-amber-500/10 border-amber-500/30 text-amber-200"
          }`}
        >
          {notice.lines.map((line, i) => (
            <p key={i} className="break-words">{line}</p>
          ))}
        </div>
      )}

      {!detail && !notice && (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#D2F800]" aria-label="Loading" />
        </div>
      )}

      {detail && (
        <>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
            <form onSubmit={handleAdd} className="flex items-end gap-2">
              <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
                Add students by roll number
                <input
                  value={rollInput}
                  onChange={(e) => setRollInput(e.target.value)}
                  placeholder="23E51A0501, 23E51A0502"
                  className={`${INPUT} w-52 sm:w-64`}
                />
              </label>
              <button type="submit" disabled={isBusy || !rollInput.trim()} className={BUTTON}>
                <UserPlus className="w-4 h-4" /> Add
              </button>
            </form>

            {students.length > 0 && (
              <div className="flex flex-wrap items-end gap-2">
                <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
                  Theory held, all
                  <input
                    inputMode="numeric"
                    value={heldInput.theory_held}
                    onChange={(e) => setHeldInput((h) => ({ ...h, theory_held: e.target.value }))}
                    className={`${INPUT} w-24`}
                  />
                </label>
                {detail.hasLab && (
                  <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
                    Lab held, all
                    <input
                      inputMode="numeric"
                      value={heldInput.lab_held}
                      onChange={(e) => setHeldInput((h) => ({ ...h, lab_held: e.target.value }))}
                      className={`${INPUT} w-24`}
                    />
                  </label>
                )}
                <button
                  type="button"
                  onClick={handleSetHeld}
                  disabled={isBusy || !(heldInput.theory_held.trim() || heldInput.lab_held.trim())}
                  className={BUTTON}
                >
                  Fill column
                </button>
              </div>
            )}

            {students.length > 0 && (
              <div className="flex items-center gap-2 lg:ml-auto">
                <button type="button" onClick={handleDownload} className={BUTTON}>
                  <Download className="w-4 h-4" /> Download CSV
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={isBusy}
                  className={BUTTON}
                >
                  <Upload className="w-4 h-4" /> Upload CSV
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFile}
                  className="hidden"
                  aria-label="Upload CSV file"
                />
              </div>
            )}
          </div>

          {students.length === 0 ? (
            <div className="p-10 rounded-[28px] border border-dashed border-white/10 text-center">
              <p className="text-sm font-bold">No students in this class yet</p>
              <p className="text-xs text-zinc-400 mt-1">
                Add them by roll number. They need to have signed up first.
              </p>
            </div>
          ) : (
            <div className="rounded-[20px] border border-white/[0.08] bg-[#14161C] overflow-auto max-h-[65vh]">
              <table className="w-full text-xs border-separate border-spacing-0">
                <thead>
                  <tr className="text-left text-zinc-400">
                    <th className="sticky left-0 top-0 z-20 bg-[#1A1D24] px-4 py-3 font-semibold border-b border-white/[0.08]">
                      Student
                    </th>
                    {fields.map((f) => (
                      <th
                        key={f.key}
                        className="sticky top-0 z-10 bg-[#1A1D24] px-2 py-3 font-semibold whitespace-nowrap border-b border-white/[0.08]"
                      >
                        {f.label}
                        {!f.whole && <span className="text-zinc-500"> /{f.max}</span>}
                      </th>
                    ))}
                    {["Attendance", "Risk", ""].map((h) => (
                      <th
                        key={h}
                        className="sticky top-0 z-10 bg-[#1A1D24] px-3 py-3 font-semibold border-b border-white/[0.08]"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, rowIndex) => {
                    const draft = drafts[s.studentId] ?? toDraft(s);
                    const rowChanged = isChanged(draft, s);
                    const pct = attendancePercent(draft);
                    return (
                      <tr key={s.studentId} className="[&>td]:border-b [&>td]:border-white/[0.04]">
                        <td
                          className={`sticky left-0 z-10 bg-[#14161C] px-4 py-2 border-l-2 ${
                            rowChanged ? "border-l-[#D2F800]" : "border-l-transparent"
                          }`}
                        >
                          <span className="block font-semibold text-white w-28 sm:w-44 truncate">
                            {s.name}
                          </span>
                          <span className="block text-zinc-500 font-mono">{s.rollNo}</span>
                        </td>
                        {fields.map((f) => {
                          const error = rowChanged ? cellError(f, draft) : null;
                          return (
                            <td key={f.key} className="px-2 py-2">
                              <input
                                id={`cell-${rowIndex}-${f.key}`}
                                inputMode={f.whole ? "numeric" : "decimal"}
                                value={draft[f.key]}
                                disabled={isBusy}
                                autoComplete="off"
                                aria-label={`${f.label}, ${s.name}`}
                                aria-invalid={Boolean(error)}
                                title={error ?? undefined}
                                onFocus={(e) => e.target.select()}
                                onKeyDown={(e) => handleKeyDown(e, rowIndex, f.key)}
                                onChange={(e) =>
                                  mergeDrafts(new Map([[s.studentId, { [f.key]: e.target.value }]]))
                                }
                                className={`w-16 rounded-lg bg-[#0D0F13] border px-2 py-1.5 tabular-nums text-white focus:outline-none ${
                                  error
                                    ? "border-rose-500"
                                    : "border-white/10 focus:border-[#D2F800]"
                                }`}
                              />
                            </td>
                          );
                        })}
                        <td
                          className={`px-3 py-2 font-bold tabular-nums ${
                            pct === null
                              ? "text-zinc-500"
                              : pct >= 75
                              ? "text-emerald-400"
                              : "text-rose-400"
                          }`}
                        >
                          {pct === null ? "—" : `${pct}%`}
                        </td>
                        <td className="px-3 py-2">
                          {s.riskLevel ? (
                            <span
                              className={`px-2 py-1 rounded-full font-bold capitalize whitespace-nowrap ${
                                RISK_STYLES[s.riskLevel]
                              }`}
                            >
                              {s.riskLevel} {Math.round((s.riskProbability ?? 0) * 100)}%
                            </span>
                          ) : (
                            <span className="text-zinc-500">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          {!s.hasRecords && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleRemove(s.studentId, s.name)}
                              aria-label={`Remove ${s.name}`}
                              title="Remove from class"
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {students.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className={`text-xs ${invalidCount ? "text-rose-400" : "text-zinc-400"}`}>
                {invalidCount
                  ? `Fix the red cells for ${plural(invalidCount, "student")} before saving.`
                  : hasChanges
                  ? `${plural(changed.length, "student")} changed, not saved yet.`
                  : "Risk covers all of a student's subjects, not just this one."}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isBusy || !hasChanges}
                  onClick={() => {
                    setDrafts({});
                    setNotice(null);
                  }}
                  className={BUTTON}
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isBusy || !hasChanges || invalidCount > 0}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D2F800] text-black text-xs font-bold hover:bg-[#c3e600] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save changes
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
