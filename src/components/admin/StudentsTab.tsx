"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Save, Search } from "lucide-react";
import { AdminStudent, getStudents, saveStudents, StudentRecordPayload } from "@/lib/api/admin";
import {
  BUTTON,
  DataTable,
  errorText,
  INPUT,
  Notice,
  plural,
  PRIMARY_BUTTON,
} from "@/components/staff/ui";

type Draft = Record<"section" | "semester" | "cgpa" | "credits" | "backlogs", string>;

const COLUMNS: { key: keyof Draft; label: string; valid: (v: string) => boolean; hint: string }[] = [
  { key: "section", label: "Section", valid: (v) => /^[a-z0-9]{0,5}$/i.test(v), hint: "Up to 5 letters or digits" },
  { key: "semester", label: "Semester", valid: (v) => /^[1-8]$/.test(v), hint: "1 to 8" },
  { key: "cgpa", label: "CGPA", valid: (v) => v === "" || (/^\d+(\.\d+)?$/.test(v) && Number(v) <= 10), hint: "0 to 10, or blank" },
  { key: "credits", label: "Credits earned", valid: (v) => /^\d+$/.test(v) && Number(v) <= 160, hint: "0 to 160" },
  { key: "backlogs", label: "Backlogs", valid: (v) => /^\d+$/.test(v) && Number(v) <= 60, hint: "0 to 60" },
];

const toDraft = (s: AdminStudent): Draft => ({
  section: s.section ?? "",
  semester: String(s.semester),
  cgpa: s.cgpa === null ? "" : String(s.cgpa),
  credits: String(s.creditsEarned),
  backlogs: String(s.activeBacklogs),
});

/** The student's changed fields only. */
function toPayload(s: AdminStudent, d: Draft): StudentRecordPayload {
  const saved = toDraft(s);
  const differs = (key: keyof Draft) => d[key].trim() !== saved[key];
  return {
    student_id: s.studentId,
    ...(differs("section") && { section: d.section.trim() || null }),
    ...(differs("semester") && { current_semester: Number(d.semester) }),
    ...(differs("cgpa") && { cgpa: d.cgpa.trim() === "" ? null : Number(d.cgpa) }),
    ...(differs("credits") && { credits_earned: Number(d.credits) }),
    ...(differs("backlogs") && { active_backlogs: Number(d.backlogs) }),
  };
}

export function StudentsTab({
  isActive,
  setNotice,
  onSaved,
}: {
  isActive: boolean;
  setNotice: (notice: Notice | null) => void;
  /** Section changes affect class sizes, so the other tabs need a refresh. */
  onSaved: () => void;
}) {
  const [students, setStudents] = useState<AdminStudent[] | null>(null);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [isBusy, setIsBusy] = useState(false);
  const requestRef = useRef(0);

  const load = useCallback(
    async (term: string) => {
      const request = ++requestRef.current;
      try {
        const res = await getStudents(term);
        if (request !== requestRef.current) return;
        setStudents(res.students);
        setTotal(res.total);
        setAppliedSearch(term);
        setDrafts({});
      } catch (err) {
        if (request === requestRef.current) setNotice({ kind: "error", lines: [errorText(err)] });
      }
    },
    [setNotice]
  );

  const changed = (students ?? []).filter((s) => {
    const draft = drafts[s.studentId];
    const saved = toDraft(s);
    return draft && COLUMNS.some(({ key }) => draft[key].trim() !== saved[key]);
  });
  const hasInvalid = changed.some((s) =>
    COLUMNS.some((c) => !c.valid(drafts[s.studentId][c.key].trim()))
  );
  const hasChanges = changed.length > 0;

  // Reload each time the tab opens, unless that would drop unsaved edits.
  const hasChangesRef = useRef(false);
  hasChangesRef.current = hasChanges;
  const searchRef = useRef("");
  searchRef.current = appliedSearch;
  useEffect(() => {
    if (isActive && !hasChangesRef.current) load(searchRef.current);
  }, [isActive, load]);

  useEffect(() => {
    if (!hasChanges) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasChanges && !window.confirm("Search again? Unsaved changes will be lost.")) return;
    setNotice(null);
    load(search);
  };

  const handleSave = async () => {
    setIsBusy(true);
    setNotice(null);
    try {
      const count = changed.length;
      const res = await saveStudents(
        changed.map((s) => toPayload(s, drafts[s.studentId]))
      );
      setNotice({
        kind: "ok",
        lines: [
          `Saved ${plural(count, "student")}.${
            res.riskUpdated ? "" : " Risk predictions couldn't be updated right now."
          }`,
        ],
      });
      await load(appliedSearch);
      onSaved();
    } catch (err) {
      setNotice({ kind: "error", lines: [errorText(err)] });
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={handleSearch} className="flex items-center gap-2">
        <input
          type="search"
          maxLength={100}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Name, roll number or email"
          aria-label="Search students"
          className={`${INPUT} w-64`}
        />
        <button type="submit" disabled={isBusy} className={BUTTON}>
          <Search className="w-4 h-4" /> Search
        </button>
      </form>

      {students === null ? (
        <Loader2 className="w-6 h-6 animate-spin text-[#D2F800] mx-auto my-16" aria-label="Loading" />
      ) : students.length === 0 ? (
        <p className="p-10 rounded-[28px] border border-dashed border-white/10 text-center text-sm font-bold">
          No students found
        </p>
      ) : (
        <>
          <DataTable headers={["Student", ...COLUMNS.map((c) => c.label)]}>
            {students.map((s) => {
              const draft = drafts[s.studentId] ?? toDraft(s);
              return (
                <tr key={s.studentId}>
                  <td>
                    <span className="block font-semibold text-white w-36 sm:w-56 truncate">{s.name}</span>
                    <span className="block text-zinc-500 w-36 sm:w-56 truncate">
                      {s.rollNo ?? `No roll number · ${s.email}`}
                    </span>
                  </td>
                  {COLUMNS.map((c) => {
                    const isValid = c.valid(draft[c.key].trim());
                    return (
                      <td key={c.key}>
                        <input
                          value={draft[c.key]}
                          disabled={isBusy}
                          autoComplete="off"
                          inputMode={c.key === "section" ? "text" : c.key === "cgpa" ? "decimal" : "numeric"}
                          aria-label={`${c.label}, ${s.name}`}
                          aria-invalid={!isValid}
                          title={isValid ? undefined : c.hint}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [s.studentId]: { ...draft, [c.key]: e.target.value },
                            }))
                          }
                          className={`w-16 rounded-lg bg-[#0D0F13] border px-2 py-1.5 tabular-nums text-white focus:outline-none ${
                            isValid ? "border-white/10 focus:border-[#D2F800]" : "border-rose-500"
                          }`}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </DataTable>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className={`text-xs ${hasInvalid ? "text-rose-400" : "text-zinc-400"}`}>
              {hasInvalid
                ? "Fix the red cells before saving."
                : hasChanges
                ? `${plural(changed.length, "student")} changed, not saved yet.`
                : total > students.length
                ? `Showing the first ${students.length} of ${total}. Search to find the rest.`
                : plural(total, "student")}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isBusy || !hasChanges}
                onClick={() => setDrafts({})}
                className={BUTTON}
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isBusy || !hasChanges || hasInvalid}
                className={PRIMARY_BUTTON}
              >
                {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save changes
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
