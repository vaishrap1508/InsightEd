"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { AdminOverview, getOverview } from "@/lib/api/admin";
import { errorText, Notice, NoticeBox } from "@/components/staff/ui";
import { FacultyTab, RunAction } from "@/components/admin/FacultyTab";
import { ClassesTab } from "@/components/admin/ClassesTab";
import { DrivesTab } from "@/components/admin/DrivesTab";
import { RosterTab } from "@/components/admin/RosterTab";
import { StudentsTab } from "@/components/admin/StudentsTab";

const TABS = [
  { key: "faculty", label: "Faculty" },
  { key: "classes", label: "Classes & subjects" },
  { key: "students", label: "Students" },
  { key: "roster", label: "College list" },
  { key: "drives", label: "Company drives" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

export default function AdminPage() {
  const [tab, setTab] = useState<TabKey>("faculty");
  const [data, setData] = useState<AdminOverview | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const refresh = useCallback(() => {
    getOverview()
      .then(setData)
      .catch((err) => setNotice({ kind: "error", lines: [errorText(err)] }));
  }, []);

  useEffect(refresh, [refresh]);

  const run: RunAction = async (action, done) => {
    setIsBusy(true);
    setNotice(null);
    try {
      setData(await action());
      setNotice({ kind: "ok", lines: [done] });
      return true;
    } catch (err) {
      setNotice({ kind: "error", lines: [errorText(err)] });
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-extrabold tracking-tight">College setup</h1>

      <div role="tablist" aria-label="Admin sections" className="flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => {
              setTab(t.key);
              setNotice(null);
            }}
            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
              tab === t.key
                ? "bg-[#D2F800] text-black border-[#D2F800]"
                : "bg-[#14161C] border-white/[0.08] text-zinc-300 hover:border-white/25"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <NoticeBox notice={notice} />

      {!data && !notice && (
        <Loader2 className="w-6 h-6 animate-spin text-[#D2F800] mx-auto my-16" aria-label="Loading" />
      )}

      {/* Tabs stay mounted so half-typed forms survive switching. */}
      {data && (
        <>
          <div hidden={tab !== "faculty"}>
            <FacultyTab faculty={data.faculty} isBusy={isBusy} run={run} />
          </div>
          <div hidden={tab !== "classes"}>
            <ClassesTab data={data} isBusy={isBusy} run={run} />
          </div>
          <div hidden={tab !== "drives"}>
            <DrivesTab drives={data.drives} isBusy={isBusy} run={run} />
          </div>
          <div hidden={tab !== "roster"}>
            <RosterTab isActive={tab === "roster"} setNotice={setNotice} onSaved={refresh} />
          </div>
          <div hidden={tab !== "students"}>
            <StudentsTab isActive={tab === "students"} setNotice={setNotice} onSaved={refresh} />
          </div>
        </>
      )}
    </div>
  );
}
