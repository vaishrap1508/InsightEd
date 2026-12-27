import { authFetch } from "@/lib/auth";
import { parseJsonOrThrow } from "@/lib/api/career";
import { CompanyDrive } from "@/types/student";

export interface AdminFaculty {
  id: number;
  name: string;
  email: string;
  department: string;
  designation: string | null;
  isActive: boolean;
  classCount: number;
}

export interface AdminSubject {
  id: number;
  code: string;
  name: string;
  credits: number;
  semester: number;
  hasLab: boolean;
}

export interface AdminClass {
  id: number;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  section: string;
  facultyId: number;
  studentCount: number;
}

export interface AdminOverview {
  faculty: AdminFaculty[];
  subjects: AdminSubject[];
  classes: AdminClass[];
  drives: CompanyDrive[];
}

export interface AdminStudent {
  studentId: number;
  rollNo: string | null;
  name: string;
  email: string;
  section: string | null;
  semester: number;
  cgpa: number | null;
  creditsEarned: number;
  activeBacklogs: number;
}

export interface StudentRecordPayload {
  student_id: number;
  // Only changed fields are sent, so an old list can't undo someone else's edit.
  section?: string | null;
  current_semester?: number;
  cgpa?: number | null;
  credits_earned?: number;
  active_backlogs?: number;
}

async function send<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await authFetch(`/admin${path}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return parseJsonOrThrow<T>(res, "That didn't work. Please try again.");
}

export const getOverview = () => send<AdminOverview>("GET", "/overview");

export const createFaculty = (body: {
  full_name: string;
  email: string;
  password: string;
  department: string;
  designation: string;
}) => send<AdminOverview>("POST", "/faculty", body);

export const setFacultyActive = (id: number, isActive: boolean) =>
  send<AdminOverview>("PATCH", `/faculty/${id}`, { is_active: isActive });

export const createSubject = (body: {
  code: string;
  name: string;
  credits: number;
  semester: number;
  has_lab: boolean;
}) => send<AdminOverview>("POST", "/subjects", body);

export const deleteSubject = (id: number) => send<AdminOverview>("DELETE", `/subjects/${id}`);

export const createClass = (body: { subject_id: number; section: string; faculty_id: number }) =>
  send<AdminOverview>("POST", "/classes", body);

export const changeTeacher = (classId: number, facultyId: number) =>
  send<AdminOverview>("PATCH", `/classes/${classId}`, { faculty_id: facultyId });

export const deleteClass = (id: number) => send<AdminOverview>("DELETE", `/classes/${id}`);

export const createDrive = (body: {
  company: string;
  role: string;
  package_lpa: number | null;
  min_cgpa: number;
  max_backlogs: number;
  drive_date: string;
}) => send<AdminOverview>("POST", "/drives", body);

export const deleteDrive = (id: number) => send<AdminOverview>("DELETE", `/drives/${id}`);

export const getStudents = (search: string) =>
  send<{ total: number; students: AdminStudent[] }>(
    "GET",
    `/students?search=${encodeURIComponent(search)}`
  );

export const saveStudents = (rows: StudentRecordPayload[]) =>
  send<{ riskUpdated: boolean }>("PUT", "/students", { rows });

export interface RosterEntry {
  id: number;
  rollNo: string;
  email: string;
  branch: string | null;
  section: string | null;
  semester: number | null;
  batchYear: number | null;
  cgpa: number | null;
  signedUp: boolean;
}

export interface Roster {
  total: number;
  signedUp: number;
  matches: number;
  entries: RosterEntry[];
}

export const getRoster = (search: string) =>
  send<Roster>("GET", `/roster?search=${encodeURIComponent(search)}`);

export const uploadRoster = (rows: Record<string, string>[]) =>
  send<{ saved: number; notes: string[] }>("POST", "/roster", { rows });

export const deleteRosterEntry = (id: number) => send<{ ok: boolean }>("DELETE", `/roster/${id}`);
