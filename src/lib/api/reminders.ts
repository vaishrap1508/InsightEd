import { CalendarEventType } from "@/types/student";
import { authFetch } from "@/lib/auth";

export type ReminderCategory = CalendarEventType;

export interface ReminderItem {
  id: string;
  title: string;
  category: ReminderCategory;
  date: string; // ISO format "YYYY-MM-DD"
  startTime: string; // e.g. "09:30 AM" or "09:30"
  endTime?: string; // e.g. "10:30 AM"
  details: Record<string, any>;
  done: boolean;
  createdAt: string; // ISO timestamp
}

const STORAGE_KEY = "insighted_reminders_v1";
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

/**
 * Initial seed reminders used only when NEXT_PUBLIC_USE_MOCK=true.
 */
export const INITIAL_SEED_REMINDERS: ReminderItem[] = [
  {
    id: "rem-1",
    date: "2026-11-10",
    startTime: "09:30 AM",
    endTime: "10:30 AM",
    title: "Neural Networks & Deep Learning: Transformer Attention Heads",
    category: "class",
    details: {
      subject: "Neural Networks and Deep Learning (CS701)",
      room: "Lab 3",
    },
    done: true,
    createdAt: "2026-11-01T08:00:00.000Z",
  },
  {
    id: "rem-2",
    date: "2026-11-10",
    startTime: "11:30 AM",
    endTime: "12:30 PM",
    title: "Blockchain Tech: Solidity Smart Contract Gas Optimization Lab",
    category: "class",
    details: {
      subject: "Blockchain Technology (CS703)",
      room: "Lab 1",
    },
    done: true,
    createdAt: "2026-11-01T08:00:00.000Z",
  },
  {
    id: "rem-3",
    date: "2026-11-10",
    startTime: "02:00 PM",
    endTime: "03:30 PM",
    title: "Full Stack Lab: Next.js SSR & Redis Distributed Caching",
    category: "class",
    details: {
      subject: "Full Stack Web Development (CS704)",
      room: "Seminar Hall 2",
    },
    done: false,
    createdAt: "2026-11-01T08:00:00.000Z",
  },
  {
    id: "rem-4",
    date: "2026-11-11",
    startTime: "11:59 PM",
    title: "Assignment 3: Edge Detection & Homography Transforms in OpenCV",
    category: "assignment",
    details: {
      subject: "Computer Vision (CS702)",
      submissionMode: "Online",
      priority: "High",
    },
    done: false,
    createdAt: "2026-11-02T08:00:00.000Z",
  },
  {
    id: "rem-5",
    date: "2026-11-12",
    startTime: "10:00 AM",
    endTime: "11:30 AM",
    title: "Network Programming: Epoll vs Select Async I/O Lab Evaluation",
    category: "class",
    details: {
      subject: "Network Programming (CS705)",
      room: "Lab 2",
    },
    done: false,
    createdAt: "2026-11-03T08:00:00.000Z",
  },
  {
    id: "rem-6",
    date: "2026-11-13",
    startTime: "04:30 PM",
    title: "IPR Case Study: Patent Infringement in Generative AI Models",
    category: "assignment",
    details: {
      subject: "Intellectual Property Rights (HS701)",
      submissionMode: "Online",
      priority: "Medium",
    },
    done: false,
    createdAt: "2026-11-04T08:00:00.000Z",
  },
  {
    id: "rem-7",
    date: "2026-11-16",
    startTime: "09:00 AM",
    title: "Tier-1 Day-1 On-Campus Placement Drive (Google & Microsoft)",
    category: "placement",
    details: {
      companyName: "Google & Microsoft",
      round: "Coding",
      mode: "On-campus",
    },
    done: false,
    createdAt: "2026-11-05T08:00:00.000Z",
  },
  {
    id: "rem-8",
    date: "2026-11-20",
    startTime: "06:00 PM",
    title: "Smart India Hackathon (SIH 2026) Internal College Screening",
    category: "event",
    details: {
      organizer: "ACM Student Chapter & Innovation Cell",
      venue: "Main Auditorium",
    },
    done: false,
    createdAt: "2026-11-06T08:00:00.000Z",
  },
  {
    id: "rem-9",
    date: "2026-11-24",
    startTime: "10:00 AM",
    title: "Mid-Term II Examination: Neural Networks & Deep Learning",
    category: "exam",
    details: {
      subject: "Neural Networks and Deep Learning (CS701)",
      examType: "Mid-II",
      examHall: "Hall B-302",
    },
    done: false,
    createdAt: "2026-11-07T08:00:00.000Z",
  },
];

function mapApiEventToReminder(evt: Record<string, any>): ReminderItem {
  return {
    id: String(evt.id),
    title: evt.title,
    category: (evt.category || evt.type || "class") as ReminderCategory,
    date: evt.date,
    startTime: evt.startTime || evt.time || "09:00 AM",
    endTime: evt.endTime || undefined,
    details: evt.details || {},
    done: Boolean(evt.done),
    createdAt: evt.createdAt || new Date().toISOString(),
  };
}

/**
 * Load all reminders from FastAPI (`GET /api/v1/calendar/events`) or localStorage mock.
 */
export async function loadReminders(): Promise<ReminderItem[]> {
  if (!USE_MOCK) {
    const response = await authFetch("/calendar/events", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Failed to load reminders: ${response.statusText}`);
    }
    const items = (await response.json()) as Record<string, any>[];
    return items.map(mapApiEventToReminder);
  }

  if (typeof window === "undefined") {
    return INITIAL_SEED_REMINDERS;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_REMINDERS));
      return INITIAL_SEED_REMINDERS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_SEED_REMINDERS;
  } catch (err) {
    console.error("Failed to load reminders from localStorage:", err);
    return INITIAL_SEED_REMINDERS;
  }
}

/**
 * Persist all reminders to localStorage (mock mode only).
 */
export async function saveReminders(reminders: ReminderItem[]): Promise<void> {
  if (!USE_MOCK || typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
  } catch (err) {
    console.error("Failed to save reminders to localStorage:", err);
  }
}

/**
 * Add a new reminder via FastAPI (`POST /api/v1/calendar/events`) or localStorage mock.
 */
export async function addReminderApi(
  reminder: Omit<ReminderItem, "id" | "createdAt">
): Promise<ReminderItem> {
  if (!USE_MOCK) {
    const response = await authFetch("/calendar/events", {
      method: "POST",
      body: JSON.stringify(reminder),
    });
    if (!response.ok) {
      throw new Error(`Failed to create reminder: ${response.statusText}`);
    }
    const created = (await response.json()) as Record<string, any>;
    return mapApiEventToReminder(created);
  }

  const currentList = await loadReminders();
  const newReminder: ReminderItem = {
    ...reminder,
    id: `rem-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
  };

  const updatedList = [newReminder, ...currentList];
  await saveReminders(updatedList);
  return newReminder;
}

/**
 * Toggle reminder completion via FastAPI (`PATCH /api/v1/calendar/events/:id/toggle`) or mock.
 */
export async function toggleReminderDoneApi(id: string): Promise<ReminderItem> {
  if (!USE_MOCK) {
    const response = await authFetch(`/calendar/events/${id}/toggle`, {
      method: "PATCH",
    });
    if (!response.ok) {
      throw new Error(`Failed to toggle reminder: ${response.statusText}`);
    }
    const updated = (await response.json()) as Record<string, any>;
    return mapApiEventToReminder(updated);
  }

  const currentList = await loadReminders();
  let updatedItem: ReminderItem | null = null;

  const updatedList = currentList.map((item) => {
    if (item.id === id) {
      updatedItem = { ...item, done: !item.done };
      return updatedItem;
    }
    return item;
  });

  if (!updatedItem) {
    throw new Error(`Reminder with id ${id} not found.`);
  }

  await saveReminders(updatedList);
  return updatedItem;
}

/**
 * Delete a reminder via FastAPI (`DELETE /api/v1/calendar/events/:id`) or mock.
 */
export async function deleteReminderApi(id: string): Promise<void> {
  if (!USE_MOCK) {
    const response = await authFetch(`/calendar/events/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error(`Failed to delete reminder: ${response.statusText}`);
    }
    return;
  }

  const currentList = await loadReminders();
  const updatedList = currentList.filter((item) => item.id !== id);
  await saveReminders(updatedList);
}

/**
 * Convert time string ("09:30 AM", "14:00", etc.) to minutes from midnight for sorting.
 */
export function timeStringToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const isPM = /pm/i.test(timeStr);
  const isAM = /am/i.test(timeStr);
  const clean = timeStr.replace(/[^\d:]/g, "");
  const parts = clean.split(":");
  let hours = parseInt(parts[0] || "0", 10);
  const minutes = parseInt(parts[1] || "0", 10);

  if (isPM && hours < 12) hours += 12;
  if (isAM && hours === 12) hours = 0;

  return hours * 60 + minutes;
}
