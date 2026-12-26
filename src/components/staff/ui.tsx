import React from "react";

export type Notice = { kind: "ok" | "error"; lines: string[] };

export const BUTTON =
  "inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-semibold text-zinc-200 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed";
export const INPUT =
  "rounded-xl bg-[#1A1D24] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D2F800]";

export const errorText = (err: unknown) =>
  err instanceof Error ? err.message : "Something went wrong. Please try again.";
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
export const PRIMARY_BUTTON =
  "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D2F800] text-black text-xs font-bold hover:bg-[#c3e600] disabled:opacity-40 disabled:cursor-not-allowed";

export function NoticeBox({ notice }: { notice: Notice | null }) {
  if (!notice) return null;
  return (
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
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
      {label}
      {children}
    </label>
  );
}

/** Scrolling table with a header that stays in view. */
export function DataTable({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="rounded-[20px] border border-white/[0.08] bg-[#14161C] overflow-auto max-h-[60vh]">
      <table className="w-full text-xs border-separate border-spacing-0 [&_td]:border-b [&_td]:border-white/[0.04] [&_td]:px-4 [&_td]:py-2.5">
        <thead>
          <tr className="text-left text-zinc-400">
            {headers.map((h) => (
              <th
                key={h}
                className="sticky top-0 z-10 bg-[#1A1D24] px-4 py-3 font-semibold whitespace-nowrap border-b border-white/[0.08]"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
