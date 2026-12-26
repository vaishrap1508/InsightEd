import { authFetch } from "@/lib/auth";
import { parseJsonOrThrow } from "@/lib/api/career";

export interface ClassSummary {
  id: number;
  subjectCode: string;
  subjectName: string;
  section: string;
  semester: number;
  hasLab: boolean;
  studentCount: number;
}

export interface ClassRecord {
  mid1: number | null;
  mid2: number | null;
  assignment: number | null;
  theory_held: number;
  theory_attended: number;
  lab_held: number;
  lab_attended: number;
}

export interface ClassStudent extends ClassRecord {
  studentId: number;
  rollNo: string;
  name: string;
  riskLevel: "low" | "medium" | "high" | null;
  riskProbability: number | null;
  hasRecords: boolean;
}

export interface ClassDetail extends ClassSummary {
  students: ClassStudent[];
}

export interface AddStudentsResult extends ClassDetail {
  added: string[];
  problems: { rollNo: string; reason: string }[];
}

export async function getClasses(): Promise<ClassSummary[]> {
  const res = await authFetch("/faculty/classes");
  return parseJsonOrThrow(res, "Couldn't load your classes.");
}

export async function getClass(classId: number): Promise<ClassDetail> {
  const res = await authFetch(`/faculty/classes/${classId}`);
  return parseJsonOrThrow(res, "Couldn't load this class.");
}

export async function saveRecords(
  classId: number,
  rows: (ClassRecord & { student_id: number })[]
): Promise<ClassDetail & { riskUpdated: boolean }> {
  const res = await authFetch(`/faculty/classes/${classId}/records`, {
    method: "PUT",
    body: JSON.stringify({ rows }),
  });
  return parseJsonOrThrow(res, "Couldn't save. Your changes are still in the table.");
}

export async function addStudents(
  classId: number,
  rollNos: string[]
): Promise<AddStudentsResult> {
  const res = await authFetch(`/faculty/classes/${classId}/students`, {
    method: "POST",
    body: JSON.stringify({ roll_nos: rollNos }),
  });
  return parseJsonOrThrow(res, "Couldn't add students.");
}

export async function removeStudent(classId: number, studentId: number): Promise<ClassDetail> {
  const res = await authFetch(`/faculty/classes/${classId}/students/${studentId}`, {
    method: "DELETE",
  });
  return parseJsonOrThrow(res, "Couldn't remove this student.");
}
