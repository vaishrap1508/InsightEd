import {
  AcademicSummary,
  ResumeAnalysis,
  StudentSettings,
  SubjectCourse,
} from "@/types/student";

export interface AdvisorData {
  summary: AcademicSummary | null;
  subjects: SubjectCourse[];
  resume: ResumeAnalysis | null;
  settings: StudentSettings | null;
}

const NO_RECORDS =
  "The records needed for that haven't been added yet. I can answer once your faculty enter them.";

export function safeBunks(s: SubjectCourse): number {
  if (s.safeBunkCount !== undefined) return s.safeBunkCount;
  return s.totalClasses > 0
    ? Math.max(0, Math.floor(s.attendedClasses / 0.75 - s.totalClasses))
    : 0;
}

function attendanceReply({ summary, subjects: all }: AdvisorData): string {
  const subjects = all.filter((s) => s.totalClasses > 0);
  if (subjects.length === 0) return NO_RECORDS;
  const lines = subjects.map(
    (s) => `• ${s.name}: ${s.attendancePercent}%, ${safeBunks(s)} safe to miss`
  );
  const lowest = subjects.reduce((a, b) =>
    b.attendancePercent < a.attendancePercent ? b : a
  );
  return `Your overall attendance is ${summary?.attendancePercent ?? 0}%. Classes you can miss and stay at 75%:\n\n${lines.join(
    "\n"
  )}\n\nYour lowest is ${lowest.name}, so avoid missing that one.`;
}

function cgpaReply({ summary, subjects, settings }: AdvisorData): string {
  if (!summary?.cgpa) return NO_RECORDS;
  const intro = `Your CGPA is ${summary.cgpa.toFixed(2)}.`;
  const target = settings?.target_cgpa;
  const credits = subjects.reduce((sum, s) => sum + s.credits, 0);
  if (!target || credits === 0) {
    return `${intro} Set a target CGPA in Settings and I can work out the SGPA you need.`;
  }
  const prior = summary.priorCredits ?? 0;
  const priorCgpa = summary.priorCgpa ?? summary.cgpa;
  const needed = (target * (prior + credits) - priorCgpa * prior) / credits;
  const goal = `your target of ${target.toFixed(2)}`;
  if (needed > 10) {
    const best = (priorCgpa * prior + 10 * credits) / (prior + credits);
    return `${intro} You can't reach ${goal} this semester: it would need an SGPA of ${needed.toFixed(
      2
    )}. With a perfect 10 you would reach ${best.toFixed(2)}.`;
  }
  if (needed <= 0) return `${intro} You are already on course for ${goal}.`;
  // Round up so that scoring the quoted SGPA really does reach the target.
  return `${intro} To reach ${goal}, you need an SGPA of about ${(
    Math.ceil(needed * 100 - 1e-6) / 100
  ).toFixed(2)} this semester (${credits} credits).`;
}

function resumeReply({ resume }: AdvisorData): string {
  if (!resume) {
    return "You haven't uploaded a resume yet. Upload a PDF in Career and I can tell you its score and missing skills.";
  }
  const role = resume.target_role_title ?? "your best-matching role";
  const missing = resume.missing_keywords.length
    ? `Skills to add or strengthen: ${resume.missing_keywords.join(", ")}.`
    : "It covers all the skills listed for that role.";
  return `Your resume scores ${resume.ats_score}/100 for ${role}. ${missing}`;
}

function marksReply({ subjects }: AdvisorData): string {
  const marked = subjects.flatMap((s) =>
    s.currentInternalMarks === null ? [] : [{ ...s, currentInternalMarks: s.currentInternalMarks }]
  );
  if (marked.length === 0) return NO_RECORDS;
  const lines = marked
    .sort((a, b) => a.currentInternalMarks - b.currentInternalMarks)
    .map((s) => `• ${s.name}: ${s.currentInternalMarks}/${s.maxInternalMarks}`);
  return `Your average mid marks, lowest first:\n\n${lines.join("\n")}`;
}

/** Rule-based answers built only from the student's own records. */
export function advisorReply(question: string, data: AdvisorData): string {
  const q = question.toLowerCase();
  if (/\b(resume|cv|ats|skills?)\b/.test(q)) return resumeReply(data);
  if (/\b(bunks?|attendance|absent|absences?|miss)\b/.test(q)) return attendanceReply(data);
  if (/\b(cgpa|sgpa|gpa|target)\b/.test(q)) return cgpaReply(data);
  if (/\b(marks?|internals?|mids?|subjects?|weakest)\b/.test(q)) return marksReply(data);
  return "I can't answer that yet. For now I can help with your attendance, CGPA target, mid marks and resume score.";
}
