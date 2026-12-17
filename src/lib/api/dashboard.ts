/**
 * Dashboard API Client for InsightED
 *
 * Uses authFetch against the FastAPI backend when NEXT_PUBLIC_USE_MOCK=false,
 * or falls back to typed mock data from src/lib/mock/dashboard.ts when enabled.
 */

import {
  DashboardSummaryResponse,
  StudentProfile,
  AcademicSummary,
  HeaderStats,
  AttendanceSplit,
  WeeklyActivity,
  CalendarEvent,
  Insight,
  SubjectCourse,
  RiskPredictionResponse,
} from "@/types/student";

import {
  mockDashboardSummary,
  mockStudentProfile,
  mockAcademicSummary,
  mockHeaderStats,
  mockAttendanceSplit,
  mockWeeklyActivity,
  mockCalendarEvents,
  mockInsights,
  mockEnrolledSubjects,
} from "@/lib/mock/dashboard";

import { authFetch } from "@/lib/auth";

// Toggle between mock and real FastAPI backend via env
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

// In-memory store for interactive mock mutations when USE_MOCK is true
let inMemoryEvents = [...mockCalendarEvents];

/**
 * Fetch the complete dashboard summary in a single round-trip.
 */
export async function getDashboardSummary(): Promise<DashboardSummaryResponse> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    return {
      ...mockDashboardSummary,
      calendarEvents: inMemoryEvents,
    };
  }

  const response = await authFetch("/dashboard/summary", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch dashboard summary: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch authenticated student profile vitals.
 */
export async function getStudentProfile(): Promise<StudentProfile> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return mockStudentProfile;
  }

  const response = await authFetch("/students/me");
  if (!response.ok) {
    throw new Error(`Failed to fetch student profile: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch student academic summary (CGPA, attendance, backlogs, credits).
 */
export async function getAcademicSummary(): Promise<AcademicSummary> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return mockAcademicSummary;
  }

  const response = await authFetch("/academic/summary", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch academic summary: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch header quick stats (classes today, assignments due, days to exam).
 */
export async function getHeaderStats(): Promise<HeaderStats> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return mockHeaderStats;
  }

  const response = await authFetch("/academic/header-stats", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch header stats: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch Theory vs Lab attendance split ratio.
 */
export async function getAttendanceSplit(): Promise<AttendanceSplit> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return mockAttendanceSplit;
  }

  const response = await authFetch("/attendance/split", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch attendance split: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch weekly activity completion percentage and delta.
 */
export async function getWeeklyActivity(): Promise<WeeklyActivity> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return mockWeeklyActivity;
  }

  const response = await authFetch("/activity/weekly", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch weekly activity: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch calendar and scheduled to-do events.
 */
export async function getCalendarEvents(params?: {
  month?: number;
  year?: number;
}): Promise<CalendarEvent[]> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return inMemoryEvents;
  }

  const searchParams = new URLSearchParams();
  if (params?.month) searchParams.set("month", params.month.toString());
  if (params?.year) searchParams.set("year", params.year.toString());
  const qs = searchParams.toString();

  const response = await authFetch(
    qs ? `/calendar/events?${qs}` : "/calendar/events",
    { cache: "no-store" }
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch calendar events: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Toggle the completion status of a calendar event / to-do item.
 */
export async function toggleCalendarEvent(id: string): Promise<CalendarEvent> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    const target = inMemoryEvents.find((e) => e.id === id);
    if (!target) throw new Error(`Event with id ${id} not found`);
    target.done = !target.done;
    return { ...target };
  }

  const response = await authFetch(`/calendar/events/${id}/toggle`, {
    method: "PATCH",
  });
  if (!response.ok) {
    throw new Error(`Failed to toggle calendar event: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Add a new task / event to the calendar and daily to-do list.
 */
export async function addCalendarEvent(
  event: Omit<CalendarEvent, "id">
): Promise<CalendarEvent> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    const newEvent: CalendarEvent = {
      ...event,
      id: `evt-${Date.now()}`,
    };
    inMemoryEvents = [newEvent, ...inMemoryEvents];
    return newEvent;
  }

  const response = await authFetch("/calendar/events", {
    method: "POST",
    body: JSON.stringify(event),
  });
  if (!response.ok) {
    throw new Error(`Failed to create calendar event: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch ambient AI academic & career insights / nudges.
 */
export async function getInsights(): Promise<Insight[]> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return mockInsights;
  }

  const response = await authFetch("/insights", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch insights: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch current semester enrolled subjects.
 */
export async function getEnrolledSubjects(): Promise<SubjectCourse[]> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return mockEnrolledSubjects;
  }

  const response = await authFetch("/academic/subjects", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch enrolled subjects: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Fetch latest ML risk prediction & SHAP reasons for the authenticated student.
 */
export async function getRiskPrediction(): Promise<RiskPredictionResponse> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return {
      status: "ok",
      model_version: "rf-v1",
      predicted_grade_band: "A",
      risk_level: "low",
      risk_probability: 0.0126,
      top_reasons: [
        { feature: "overall", impact: 0.0, message: "No major risk factors" },
      ],
      created_at: new Date().toISOString(),
    };
  }

  const response = await authFetch("/insights/risk", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch risk prediction: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Trigger live recalculation of ML risk prediction (`POST /api/v1/predict`).
 */
export async function recalculateRiskPrediction(): Promise<RiskPredictionResponse> {
  if (USE_MOCK) {
    return getRiskPrediction();
  }

  const response = await authFetch("/predict", {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(`Failed to recalculate risk prediction: ${response.statusText}`);
  }
  return response.json();
}
