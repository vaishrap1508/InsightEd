/**
 * Dashboard API Client for InsightED
 *
 * Currently serves typed mock data from src/lib/mock/dashboard.ts.
 * Designed to be swapped seamlessly with FastAPI backend endpoints:
 *   GET /api/v1/dashboard/summary
 *   GET /api/v1/students/me
 *   GET /api/v1/academic/summary
 *   GET /api/v1/calendar/events
 *   POST /api/v1/calendar/events
 *   PATCH /api/v1/calendar/events/:id/toggle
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

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

// Toggle between mock and real FastAPI backend via env
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

// In-memory store for interactive mock mutations (e.g. adding or toggling tasks)
let inMemoryEvents = [...mockCalendarEvents];

/**
 * Fetch the complete dashboard summary in a single round-trip.
 * Primary endpoint for the main dashboard view.
 */
export async function getDashboardSummary(): Promise<DashboardSummaryResponse> {
  if (USE_MOCK) {
    // Simulated network latency (100ms) for realistic async behavior
    await new Promise((resolve) => setTimeout(resolve, 100));
    return {
      ...mockDashboardSummary,
      calendarEvents: inMemoryEvents,
    };
  }

  const response = await fetch(`${API_BASE_URL}/dashboard/summary`, {
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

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

  const response = await fetch(`${API_BASE_URL}/students/me`, {
    headers: { "Content-Type": "application/json" },
  });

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

  const response = await fetch(`${API_BASE_URL}/academic/summary`, {
    headers: { "Content-Type": "application/json" },
  });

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

  const response = await fetch(`${API_BASE_URL}/academic/header-stats`, {
    headers: { "Content-Type": "application/json" },
  });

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

  const response = await fetch(`${API_BASE_URL}/attendance/split`, {
    headers: { "Content-Type": "application/json" },
  });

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

  const response = await fetch(`${API_BASE_URL}/activity/weekly`, {
    headers: { "Content-Type": "application/json" },
  });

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

  const url = `${API_BASE_URL}/calendar/events?${searchParams.toString()}`;
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
  });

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

  const response = await fetch(`${API_BASE_URL}/calendar/events/${id}/toggle`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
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

  const response = await fetch(`${API_BASE_URL}/calendar/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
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

  const response = await fetch(`${API_BASE_URL}/insights`, {
    headers: { "Content-Type": "application/json" },
  });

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

  const response = await fetch(`${API_BASE_URL}/academic/subjects`, {
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch enrolled subjects: ${response.statusText}`);
  }

  return response.json();
}

