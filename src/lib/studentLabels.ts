import { StudentProfile } from "@/types/student";

const ROMAN_YEARS = ["", "I", "II", "III", "IV"];

/** e.g. "B.Tech CSE · IV Year · Sem 7" */
export function programLabel(profile?: StudentProfile): string {
  if (!profile || !profile.semester) return "B.Tech";
  const branch =
    profile.branch === "Computer Science & Engineering" ? "CSE" : profile.branch;
  const year = ROMAN_YEARS[profile.year] ?? String(profile.year);
  return `B.Tech ${branch} · ${year} Year · Sem ${profile.semester}`;
}
