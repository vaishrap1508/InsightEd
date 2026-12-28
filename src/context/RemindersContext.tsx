"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  ReminderItem,
  loadReminders,
  addReminderApi,
  toggleReminderDoneApi,
  deleteReminderApi,
  timeStringToMinutes,
  INITIAL_SEED_REMINDERS,
} from "@/lib/api/reminders";
import { useAuth } from "@/lib/auth";

export interface HeaderStatsCalculated {
  classesToday: number;
  assignmentsDue: number;
  daysToNextExam: number | string;
}

interface ToastState {
  message: string;
  visible: boolean;
}

interface RemindersContextType {
  reminders: ReminderItem[];
  isLoading: boolean;
  selectedDate: string; // ISO "YYYY-MM-DD"
  setSelectedDate: (date: string) => void;
  todayDate: string; // ISO "YYYY-MM-DD"
  addReminder: (
    item: Omit<ReminderItem, "id" | "createdAt">
  ) => Promise<ReminderItem>;
  toggleDone: (id: string) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  getByDate: (date: string) => ReminderItem[];
  stats: HeaderStatsCalculated;
  toast: ToastState | null;
  showToast: (message: string) => void;
  hideToast: () => void;
}

const RemindersContext = createContext<RemindersContextType | undefined>(
  undefined
);

// Fixed value for server render only; replaced by the real date on mount.
const SSR_PLACEHOLDER_DATE = "2026-01-01";

function localIsoDate(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export const RemindersProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isLoggedIn, isLoaded } = useAuth();
  const [reminders, setReminders] = useState<ReminderItem[]>(
    USE_MOCK ? INITIAL_SEED_REMINDERS : []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>(SSR_PLACEHOLDER_DATE);
  const [todayDate, setTodayDate] = useState<string>(SSR_PLACEHOLDER_DATE);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Resolve client system date after mount to prevent SSR hydration mismatch
  useEffect(() => {
    let current = SSR_PLACEHOLDER_DATE;
    const syncToday = () => {
      const next = localIsoDate();
      if (next === current) return;
      const previous = current;
      current = next;
      setTodayDate(next);
      // Follow the day change unless the student is looking at another date.
      setSelectedDate((selected) => (selected === previous ? next : selected));
    };
    syncToday();
    // A tab left open overnight should not keep yesterday as "today".
    window.addEventListener("focus", syncToday);
    return () => window.removeEventListener("focus", syncToday);
  }, []);

  // Load reminders from API (or localStorage mock) whenever auth state resolves
  useEffect(() => {
    if (!USE_MOCK && (!isLoaded || !isLoggedIn)) {
      if (isLoaded && !isLoggedIn) {
        setReminders([]);
        setIsLoading(false);
      }
      return;
    }

    let isSubscribed = true;
    setIsLoading(true);
    loadReminders()
      .then((data) => {
        if (isSubscribed) {
          setReminders(data);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.warn("Failed to load initial reminders:", err);
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [isLoaded, isLoggedIn, user?.id]);

  // Toast notification timer
  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true });
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast?.visible) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Add reminder
  const addReminder = useCallback(
    async (item: Omit<ReminderItem, "id" | "createdAt">): Promise<ReminderItem> => {
      const created = await addReminderApi(item);
      setReminders((prev) => [created, ...prev]);
      // If date was chosen, select that date on the calendar so it is displayed immediately
      setSelectedDate(created.date);
      return created;
    },
    []
  );

  // Toggle done status
  const toggleDone = useCallback(async (id: string): Promise<void> => {
    // Optimistic UI update
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r))
    );
    try {
      await toggleReminderDoneApi(id);
    } catch (err) {
      console.warn("Failed to toggle reminder status:", err);
      // Revert if API failed
      const reloaded = await loadReminders();
      setReminders(reloaded);
    }
  }, []);

  // Delete reminder
  const deleteReminder = useCallback(async (id: string): Promise<void> => {
    // Optimistic UI update
    setReminders((prev) => prev.filter((r) => r.id !== id));
    try {
      await deleteReminderApi(id);
    } catch (err) {
      console.warn("Failed to delete reminder:", err);
      const reloaded = await loadReminders();
      setReminders(reloaded);
    }
  }, []);

  // Get reminders for a specific date, sorted chronologically by time
  const getByDate = useCallback(
    (date: string): ReminderItem[] => {
      const forDate = reminders.filter((r) => r.date === date);
      return forDate.sort(
        (a, b) =>
          timeStringToMinutes(a.startTime) - timeStringToMinutes(b.startTime)
      );
    },
    [reminders]
  );

  // Dynamically calculate Header Stats from the current reminders store
  const stats: HeaderStatsCalculated = useMemo(() => {
    // 1. Classes today
    const classesToday = reminders.filter(
      (r) => r.category === "class" && r.date === todayDate
    ).length;

    // 2. Assignments due (pending assignments)
    const assignmentsDue = reminders.filter(
      (r) => r.category === "assignment" && !r.done
    ).length;

    // 3. Days to next exam
    const upcomingExams = reminders
      .filter((r) => r.category === "exam" && !r.done && r.date >= todayDate)
      .sort((a, b) => a.date.localeCompare(b.date));

    let daysToNextExam: number | string = "--";
    if (upcomingExams.length > 0) {
      const [tY, tM, tD] = todayDate.split("-").map(Number);
      const [eY, eM, eD] = upcomingExams[0].date.split("-").map(Number);
      const tDate = new Date(tY, tM - 1, tD);
      const eDate = new Date(eY, eM - 1, eD);
      const diffTime = eDate.getTime() - tDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      daysToNextExam = Math.max(0, diffDays);
    }

    return {
      classesToday,
      assignmentsDue,
      daysToNextExam,
    };
  }, [reminders, todayDate]);

  const value = useMemo(
    () => ({
      reminders,
      isLoading,
      selectedDate,
      setSelectedDate,
      todayDate,
      addReminder,
      toggleDone,
      deleteReminder,
      getByDate,
      stats,
      toast,
      showToast,
      hideToast,
    }),
    [
      reminders,
      isLoading,
      selectedDate,
      todayDate,
      addReminder,
      toggleDone,
      deleteReminder,
      getByDate,
      stats,
      toast,
      showToast,
      hideToast,
    ]
  );

  return (
    <RemindersContext.Provider value={value}>
      {children}
    </RemindersContext.Provider>
  );
};

export function useReminders(): RemindersContextType {
  const context = useContext(RemindersContext);
  if (!context) {
    throw new Error("useReminders must be used within a RemindersProvider");
  }
  return context;
}

