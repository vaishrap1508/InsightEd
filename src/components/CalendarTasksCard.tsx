"use client";

import React, { useState, useEffect, useMemo } from "react";
import { CalendarEventType } from "@/types/student";
import { useReminders } from "@/context/RemindersContext";
import { ReminderItem } from "@/lib/api/reminders";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  CalendarX,
} from "lucide-react";

interface CalendarTasksCardProps {
  onOpenAddReminder?: () => void;
  // Backwards compatibility props
  events?: any[];
  onToggleEvent?: (id: string) => void;
  initialTasks?: any[];
  tasks?: any[];
  onToggleTask?: (id: string) => void;
  onOpenAddTask?: () => void;
}

export const CalendarTasksCard: React.FC<CalendarTasksCardProps> = ({
  onOpenAddReminder,
  onOpenAddTask,
}) => {
  const {
    reminders,
    getByDate,
    toggleDone,
    deleteReminder,
    selectedDate,
    setSelectedDate,
    todayDate,
  } = useReminders();

  const handleAdd = onOpenAddReminder || onOpenAddTask;

  // Selected date components
  const [selectedY, selectedM, selectedD] = useMemo(() => {
    const parts = (selectedDate || todayDate).split("-").map(Number);
    return [parts[0], parts[1] - 1, parts[2]];
  }, [selectedDate, todayDate]);

  // View date (month/year) being navigated in calendar view
  const [viewDate, setViewDate] = useState<Date>(
    () => new Date(selectedY, selectedM, 1)
  );

  // Synchronize viewDate when selectedDate changes to a different month/year
  useEffect(() => {
    setViewDate((prev) => {
      if (
        prev.getFullYear() !== selectedY ||
        prev.getMonth() !== selectedM
      ) {
        return new Date(selectedY, selectedM, 1);
      }
      return prev;
    });
  }, [selectedY, selectedM]);

  // Month navigation handlers
  const handlePrevMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleResetToday = () => {
    setSelectedDate(todayDate);
    const [tY, tM] = todayDate.split("-").map(Number);
    setViewDate(new Date(tY, tM - 1, 1));
  };

  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const startDayOffset = new Date(viewYear, viewMonth, 1).getDay();

  const monthLabel = viewDate.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const calendarGrid = useMemo(() => {
    const grid: { day: number | null; isCurrentMonth: boolean }[] = [];
    for (let i = 0; i < startDayOffset; i++) {
      grid.push({ day: null, isCurrentMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      grid.push({ day: d, isCurrentMonth: true });
    }
    return grid;
  }, [startDayOffset, daysInMonth]);

  // Set of dates that have at least one reminder in the store
  const datesWithReminders = useMemo(() => {
    const set = new Set<string>();
    reminders.forEach((r) => {
      if (r.date) set.add(r.date);
    });
    return set;
  }, [reminders]);

  // Reminders for the selected day from the store (already sorted by time)
  const displayedReminders: ReminderItem[] = useMemo(() => {
    return getByDate(selectedDate);
  }, [getByDate, selectedDate]);

  // Category styling helpers
  const getCategoryTheme = (category: CalendarEventType) => {
    switch (category) {
      case "class":
        return {
          dotBg: "bg-[#D2F800]",
          badgeClass: "text-[#D2F800] bg-[#D2F800]/10 border border-[#D2F800]/20",
        };
      case "assignment":
        return {
          dotBg: "bg-amber-400",
          badgeClass: "text-amber-400 bg-amber-400/10 border border-amber-400/20",
        };
      case "exam":
        return {
          dotBg: "bg-rose-400",
          badgeClass: "text-rose-400 bg-rose-400/10 border border-rose-400/20",
        };
      case "placement":
        return {
          dotBg: "bg-purple-400",
          badgeClass: "text-purple-400 bg-purple-400/10 border border-purple-400/20",
        };
      case "event":
      default:
        return {
          dotBg: "bg-cyan-400",
          badgeClass: "text-cyan-400 bg-cyan-400/10 border border-cyan-400/20",
        };
    }
  };

  // Format header title: "Today" vs "Schedule for <date>"
  const scheduleTitle = useMemo(() => {
    if (selectedDate === todayDate) {
      return "Today";
    }
    const [y, m, d] = selectedDate.split("-").map(Number);
    if (!y || !m || !d) return `Schedule for ${selectedDate}`;
    const dateObj = new Date(y, m - 1, d);
    const formatted = dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    return `Schedule for ${formatted}`;
  }, [selectedDate, todayDate]);

  const doneCount = displayedReminders.filter((e) => e.done).length;

  const handleDeleteWithConfirm = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window !== "undefined") {
      const confirmed = window.confirm(`Are you sure you want to delete "${title}"?`);
      if (confirmed) {
        deleteReminder(id);
      }
    } else {
      deleteReminder(id);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#14161C] border border-white/[0.07] p-6 shadow-card-dark transition-all duration-300 hover:border-white/[0.12] flex flex-col">
      {/* Calendar Section */}
      <div>
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4">
          <h3 className="text-base font-bold text-white tracking-tight">
            Academic Calendar & Tasks
          </h3>
          <div className="flex items-center gap-1 text-zinc-500">
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded-lg hover:text-white hover:bg-white/5 transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetToday}
              className="text-xs font-semibold px-2 py-0.5 rounded-md hover:text-[#D2F800] hover:bg-white/5 transition-colors"
              title="Jump to Today's Month"
            >
              {monthLabel}
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded-lg hover:text-white hover:bg-white/5 transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-zinc-500 mb-2">
          <span>Su</span>
          <span>Mo</span>
          <span>Tu</span>
          <span>We</span>
          <span>Th</span>
          <span>Fr</span>
          <span>Sa</span>
        </div>

        {/* Calendar Day Matrix */}
        <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
          {calendarGrid.map((cell, idx) => {
            if (!cell.day) {
              return <div key={`empty-${idx}`} className="h-7" />;
            }

            const dayNum = cell.day;
            const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
            const isToday = dateStr === todayDate;
            const isSelected = dateStr === selectedDate;
            const hasEvent = datesWithReminders.has(dateStr);

            return (
              <button
                key={`day-${cell.day}`}
                onClick={() => setSelectedDate(dateStr)}
                className={`relative h-7 w-7 mx-auto flex items-center justify-center rounded-full text-xs transition-all ${
                  isSelected && isToday
                    ? "bg-[#D2F800] text-black font-extrabold ring-2 ring-white shadow-[0_0_14px_rgba(210,248,0,0.6)]"
                    : isSelected && !isToday
                    ? "bg-[#D2F800] text-black font-extrabold shadow-[0_0_12px_rgba(210,248,0,0.4)] scale-105"
                    : isToday && !isSelected
                    ? "border-2 border-[#D2F800] text-[#D2F800] font-bold bg-[#D2F800]/10"
                    : "text-zinc-300 hover:text-white hover:bg-white/[0.06] font-medium"
                }`}
                title={dateStr}
              >
                <span>{cell.day}</span>
                {/* Event Dot on dates with reminders */}
                {hasEvent && !isSelected && (
                  <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-[#D2F800]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily To-Do List Section */}
      <div className="pt-4 mt-3 border-t border-white/[0.06]">
        <div className="flex items-center justify-between pb-3">
          <h4 className="text-sm font-bold text-white tracking-tight">
            {scheduleTitle}
          </h4>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 font-medium">
              {doneCount}/{displayedReminders.length} Done
            </span>
            {handleAdd && (
              <button
                onClick={handleAdd}
                className="flex items-center gap-1 text-[11px] font-bold text-[#D2F800] bg-[#D2F800]/10 hover:bg-[#D2F800]/25 px-2 py-0.5 rounded-lg transition-colors"
                title="Add reminder to Schedule"
              >
                <Plus className="w-3 h-3 stroke-[3]" />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>

        {/* Task Timeline Items */}
        <div className="flex flex-col gap-2.5">
          {displayedReminders.map((reminder) => {
            const theme = getCategoryTheme(reminder.category);
            const timeDisplay = reminder.endTime
              ? `${reminder.startTime} - ${reminder.endTime}`
              : reminder.startTime;

            // Details subtitle fallback
            const subtitle =
              reminder.details?.subject ||
              reminder.details?.companyName ||
              reminder.details?.organizer ||
              reminder.category.toUpperCase();

            return (
              <div
                key={reminder.id}
                onClick={() => toggleDone(reminder.id)}
                className={`group flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer ${
                  reminder.done
                    ? "bg-white/[0.02] border-white/[0.04] opacity-60"
                    : "bg-[#1A1D24] border-white/[0.05] hover:border-white/[0.12]"
                }`}
              >
                {/* Left side: Time, Category Tag with colored dot, and Details */}
                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <div className="order-2 flex flex-col gap-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-white tabular-nums">
                        {timeDisplay}
                      </span>
                      {/* Category Tag + Colored Dot */}
                      <span
                        className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md ${theme.badgeClass}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${theme.dotBg}`}
                        />
                        {reminder.category}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#D2F800] font-medium truncate">
                      {subtitle}
                    </span>
                  </div>

                  <span
                    className={`order-1 text-sm font-semibold tracking-tight leading-snug line-clamp-2 break-words ${
                      reminder.done
                        ? "line-through text-zinc-500"
                        : "text-zinc-200"
                    }`}
                    title={reminder.title}
                  >
                    {reminder.title}
                  </span>
                </div>

                {/* Right side: Done toggle & Delete button */}
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  {/* Delete button (with confirm) */}
                  <button
                    onClick={(e) =>
                      handleDeleteWithConfirm(reminder.id, reminder.title, e)
                    }
                    className="md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                    title="Delete reminder"
                    aria-label="Delete reminder"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Done toggle checkbox */}
                  <div className="text-zinc-600 group-hover:text-[#D2F800] transition-colors">
                    {reminder.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#D2F800]" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Empty state: Nothing scheduled — add a reminder */}
          {displayedReminders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-7 text-center rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.01]">
              <CalendarX className="w-6 h-6 text-zinc-600 mb-1.5 stroke-[1.5]" />
              <p className="text-xs text-zinc-400 font-medium">
                Nothing scheduled —{" "}
                <button
                  onClick={handleAdd}
                  className="text-[#D2F800] font-bold hover:underline"
                >
                  add a reminder
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
