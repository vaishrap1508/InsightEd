/**
 * Career, Resume ATS, Skill Radar, and Student Settings API Client
 */

import { authFetch } from "@/lib/auth";
import {
  CareerRecommendationsResponse,
  CareerRoleItem,
  LatestResumeResponse,
  SkillRadarResponse,
  StudentDrive,
  StudentSettings,
} from "@/types/student";

export async function parseJsonOrThrow<T>(res: Response, fallbackMsg: string): Promise<T> {
  if (!res.ok) {
    let message = fallbackMsg;
    try {
      const body = await res.json();
      if (typeof body?.detail === "string") {
        message = body.detail;
      } else if (typeof body?.detail?.[0]?.msg === "string") {
        message = body.detail[0].msg.replace(/^Value error,\s*/i, "");
      }
    } catch {
      // Ignore parse errors
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function uploadResume(file: File): Promise<LatestResumeResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await authFetch("/resume", {
    method: "POST",
    body: formData,
  });
  return parseJsonOrThrow<LatestResumeResponse>(res, "Failed to analyze resume.");
}

export async function getLatestResume(): Promise<LatestResumeResponse> {
  const res = await authFetch("/resume/latest");
  return parseJsonOrThrow<LatestResumeResponse>(res, "Failed to load latest resume.");
}

export async function getCareerRoles(): Promise<CareerRoleItem[]> {
  const res = await authFetch("/careers/roles");
  return parseJsonOrThrow<CareerRoleItem[]>(res, "Failed to load career roles.");
}

export async function getCareerRecommendations(): Promise<CareerRecommendationsResponse> {
  const res = await authFetch("/careers/recommend");
  return parseJsonOrThrow<CareerRecommendationsResponse>(
    res,
    "Failed to load career recommendations."
  );
}

export async function getDrives(): Promise<StudentDrive[]> {
  const res = await authFetch("/drives");
  return parseJsonOrThrow<StudentDrive[]>(res, "Failed to load company drives.");
}

export async function getSkillRadar(): Promise<SkillRadarResponse> {
  const res = await authFetch("/skills/radar");
  return parseJsonOrThrow<SkillRadarResponse>(res, "Failed to load skill radar.");
}

export async function getStudentSettings(): Promise<StudentSettings> {
  const res = await authFetch("/students/me");
  return parseJsonOrThrow<StudentSettings>(res, "Failed to load student settings.");
}

export async function updateStudentSettings(payload: {
  target_role_id?: number | null;
  target_cgpa?: number | null;
  attendance_alert_threshold?: number;
  linkedin_url?: string | null;
  github_url?: string | null;
  leetcode_url?: string | null;
}): Promise<StudentSettings> {
  const res = await authFetch("/students/me/settings", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<StudentSettings>(res, "Failed to save settings.");
}

export async function saveStudentDetails(payload: {
  roll_no: string | null;
  branch: string;
  batch_year: number;
  current_semester: number;
  section: string | null;
  weekly_study_hours: number;
  target_role_id: number | null;
  target_cgpa: number | null;
  linkedin_url: string | null;
  github_url: string | null;
}): Promise<StudentSettings> {
  const res = await authFetch("/students/me/details", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<StudentSettings>(res, "Couldn't save your details. Please try again.");
}
