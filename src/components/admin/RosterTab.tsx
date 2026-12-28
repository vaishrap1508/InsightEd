"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2, Search, Trash2, Upload } from "lucide-react";
import { deleteRosterEntry, getRoster, Roster, RosterEntry, uploadRoster } from "@/lib/api/admin";
import { downloadCsv, headerKey, parseCsv } from "@/lib/csv";
import { BUTTON, DataTable, errorText, INPUT, Notice, plural, PRIMARY_BUTTON } from "@/components/staff/ui";

/** CSV column → the headings we accept for it. The first one goes in the template. */
const COLUMNS: Record<string, string[]> = {
  roll_no: ["roll_no", "roll_number", "hall_ticket_no"],
  email: ["email", "college_email", "email_id"],
  branch: ["branch", "department"],
  section: ["section"],
  current_semester: ["semester", "sem"],
  batch_year: ["batch"],
  cgpa: ["cgpa"],
  credits_earned: ["credits", "credits_earned"],
  active_backlogs: ["backlogs", "active_backlogs"],
};
const MAX_ROWS = 3000;

function readRoster(text: string): Record<string, string>[] {
  const [header, ...rows] = parseCsv(text);
  const keys = (header ?? []).map(headerKey);
  const columns = Object.entries(COLUMNS)
    .map(([field, names]) => ({ field, col: keys.findIndex((k) => names.some((n) => headerKey(n) === k)) }))
    .filter((c) => c.col >= 0);
  for (const field of ["roll_no", "email"]) {
    if (!columns.some((c) => c.field === field)) {
      throw new Error(`The first row needs a "${field}" column. Download the template to see the format.`);
    }
  }
  if (rows.length === 0) throw new Error("This file has no students in it.");
  if (rows.length > MAX_ROWS) throw new Error(`Upload up to ${MAX_ROWS} students at a time.`);
  return rows.map((row) => Object.fromEntries(columns.map(({ field, col }) => [field, row[col] ?? ""])));
}

export function RosterTab({
  isActive,
  setNotice,
  onSaved,
}: {
  isActive: boolean;
  setNotice: (notice: Notice | null) => void;
  /** An upload can change sections, so class sizes need a refresh. */
  onSaved: () => void;
}) {
  const [roster, setRoster] = useState<Roster | null>(null);
  const [search, setSearch] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const appliedSearch = useRef("");
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    try {
      const res = await getRoster(appliedSearch.current);
      if (request === requestRef.current) setRoster(res);
    } catch (err) {
      if (request === requestRef.current) setNotice({ kind: "error", lines: [errorText(err)] });
    }
  }, [setNotice]);

  useEffect(() => {
    if (isActive) load();
  }, [isActive, load]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so the same file can be chosen again
    if (!file) return;
    setIsBusy(true);
    setNotice(null);
    try {
      const res = await uploadRoster(readRoster(await file.text()));
      setNotice({ kind: "ok", lines: [`Saved ${plural(res.saved, "student")} to the list.`, ...res.notes] });
      await load();
      onSaved();
    } catch (err) {
      setNotice({ kind: "error", lines: [errorText(err)] });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async (entry: RosterEntry) => {
    if (!window.confirm(`Take ${entry.rollNo} off the list? Their account isn't affected.`)) return;
    setIsBusy(true);
    setNotice(null);
    try {
      await deleteRosterEntry(entry.id);
      setNotice({ kind: "ok", lines: [`Took ${entry.rollNo} off the list.`] });
      await load();
    } catch (err) {
      setNotice({ kind: "error", lines: [errorText(err)] });
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-xs text-zinc-400 leading-relaxed">
          Upload your college&apos;s student list as a CSV file. Students who sign up with the same roll
          number and email get these details filled in. Only roll number and email are required, and
          blank cells keep what was uploaded before.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsv("student-list-template.csv", Object.values(COLUMNS).map(([name]) => name).join(",") + "\r\n")
            }
            className={BUTTON}
          >
            <Download className="w-4 h-4" /> Template
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => fileRef.current?.click()}
            className={PRIMARY_BUTTON}
          >
            {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Upload CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFile}
            aria-label="Student list CSV"
            className="hidden"
          />
        </div>
      </div>

      {roster === null ? (
        <Loader2 className="w-6 h-6 animate-spin text-[#D2F800] mx-auto my-16" aria-label="Loading" />
      ) : roster.total === 0 ? (
        <p className="p-10 rounded-[28px] border border-dashed border-white/10 text-center text-sm font-bold">
          No student list uploaded yet
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                appliedSearch.current = search;
                load();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="search"
                maxLength={100}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Roll number or email"
                aria-label="Search the college list"
                className={`${INPUT} w-56`}
              />
              <button type="submit" className={BUTTON}>
                <Search className="w-4 h-4" /> Search
              </button>
            </form>
            <p className="text-xs text-zinc-400">
              {roster.signedUp} of {plural(roster.total, "student")} signed up
            </p>
          </div>

          <DataTable
            headers={["Student", "Branch", "Section", "Semester", "Batch", "CGPA", "Account", "Remove"]}
          >
            {roster.entries.map((e) => (
              <tr key={e.id}>
                <td>
                  <span className="block font-semibold text-white">{e.rollNo}</span>
                  <span className="block text-zinc-500">{e.email}</span>
                </td>
                <td>{e.branch ?? "—"}</td>
                <td>{e.section ?? "—"}</td>
                <td>{e.semester ?? "—"}</td>
                <td className="whitespace-nowrap">
                  {e.batchYear ? `${e.batchYear}–${e.batchYear + 4}` : "—"}
                </td>
                <td className="tabular-nums">{e.cgpa ?? "—"}</td>
                <td className={`whitespace-nowrap ${e.signedUp ? "text-emerald-300" : "text-zinc-500"}`}>
                  {e.signedUp ? "Signed up" : "Not yet"}
                </td>
                <td>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(e)}
                    aria-label={`Remove ${e.rollNo}`}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 disabled:opacity-40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </DataTable>
          {roster.matches !== roster.entries.length && (
            <p className="text-xs text-zinc-400">
              Showing the first {roster.entries.length} of {roster.matches}. Search to find the rest.
            </p>
          )}
          {roster.matches === 0 && <p className="text-xs text-zinc-400">No students match that search.</p>}
        </>
      )}
    </div>
  );
}
