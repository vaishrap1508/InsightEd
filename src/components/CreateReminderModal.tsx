"use client";

import React, { useState, useEffect, useMemo } from "react";
import { CalendarEvent, CalendarEventType, SubjectCourse } from "@/types/student";
import {
  REMINDER_CATEGORIES,
  REMINDER_CATEGORY_CONFIG,
  buildEventDetails,
  formatTime12h,
  ReminderFieldConfig,
} from "@/data/reminderConfig";
import { useReminders } from "@/context/RemindersContext";
import { X, Calendar as CalendarIcon, Clock, AlertCircle } from "lucide-react";

interface CreateReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (event: Omit<CalendarEvent, "id">) => Promise<void> | void;
  subjects?: SubjectCourse[];
  isLightMode?: boolean;
}

const NO_SUBJECTS: SubjectCourse[] = [];

export const CreateReminderModal: React.FC<CreateReminderModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  subjects = NO_SUBJECTS,
  isLightMode = false,
}) => {
  const { addReminder, showToast, selectedDate } = useReminders();

  // Always-shown fields state
  const [category, setCategory] = useState<CalendarEventType>("class");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(selectedDate);

  // Sync date with selectedDate when modal opens
  useEffect(() => {
    if (isOpen) {
      setDate(selectedDate);
    }
  }, [isOpen, selectedDate]);

  // Dynamic category-specific field values
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  // Validation errors map (fieldKey -> errorMessage)
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Subject options formatted from enrolled courses
  const subjectOptions = useMemo(() => {
    return subjects.map((s) => ({
      value: `${s.name} (${s.code})`,
      label: `${s.name} (${s.code})`,
    }));
  }, [subjects]);

  // Initialize or reset default field values when modal opens or category changes
  const activeCategoryConfig = REMINDER_CATEGORY_CONFIG[category];

  useEffect(() => {
    if (isOpen) {
      // Initialize subject dropdown default if available
      const defaultSubject = subjectOptions[0]?.value ?? "";
      setFieldValues((prev) => {
        const next = { ...prev };
        if (!next.subject && activeCategoryConfig.fields.some((f) => f.key === "subject")) {
          next.subject = defaultSubject;
        }
        // Initialize other default values if unset
        activeCategoryConfig.fields.forEach((field) => {
          if (field.defaultValue && !next[field.key]) {
            next[field.key] = field.defaultValue;
          }
        });
        return next;
      });
    }
  }, [isOpen, activeCategoryConfig, subjectOptions]);

  // Handle switching categories: Clear fields that are no longer shown in the new category
  const handleCategoryChange = (newCategory: CalendarEventType) => {
    const newConfig = REMINDER_CATEGORY_CONFIG[newCategory];
    const allowedKeys = new Set(newConfig.fields.map((f) => f.key));

    setFieldValues((prev) => {
      const updated: Record<string, string> = {};
      // Retain values only if the field exists in the new category
      for (const [key, val] of Object.entries(prev)) {
        if (allowedKeys.has(key)) {
          updated[key] = val;
        }
      }
      // Set defaults for newly shown fields
      newConfig.fields.forEach((f) => {
        if (f.key === "subject" && !updated.subject && subjectOptions[0]) {
          updated.subject = subjectOptions[0].value;
        } else if (f.defaultValue && !updated[f.key]) {
          updated[f.key] = f.defaultValue;
        }
      });
      return updated;
    });

    // Clear stale validation errors of removed fields
    setErrors((prev) => {
      const updated: Record<string, string> = {};
      if (prev.title) updated.title = prev.title;
      if (prev.date) updated.date = prev.date;
      for (const [key, val] of Object.entries(prev)) {
        if (allowedKeys.has(key)) {
          updated[key] = val;
        }
      }
      return updated;
    });

    setCategory(newCategory);
  };

  const handleFieldChange = (key: string, value: string) => {
    setFieldValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (errors.title) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.title;
        return next;
      });
    }
  };

  const handleDateChange = (value: string) => {
    setDate(value);
    if (errors.date) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.date;
        return next;
      });
    }
  };

  // Validate all required fields
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "Reminder title is required";
    }

    if (!date.trim()) {
      newErrors.date = "Scheduled date is required";
    }

    activeCategoryConfig.fields.forEach((field) => {
      if (field.required) {
        const val = fieldValues[field.key];
        if (!val || !val.trim()) {
          newErrors[field.key] = `${field.label} is required`;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form submission handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      // Determine start time and end time for the category
      const rawStartTime =
        category === "class"
          ? fieldValues.startTime || "09:30"
          : category === "assignment"
          ? fieldValues.dueTime || "23:59"
          : category === "exam"
          ? fieldValues.startTime || "10:00"
          : category === "placement"
          ? fieldValues.time || "14:00"
          : fieldValues.startTime || "16:00";

      const start12 = formatTime12h(rawStartTime);
      const end12 = fieldValues.endTime ? formatTime12h(fieldValues.endTime) : undefined;

      // 1. Save directly into shared persistent reminders store
      await addReminder({
        title: title.trim(),
        category,
        date: date.trim(),
        startTime: start12,
        endTime: end12,
        details: { ...fieldValues },
        done: false,
      });

      // 2. Show success toast notification
      showToast(`Reminder added for ${date.trim()}, ${start12}`);

      // 3. Optional callback for external listeners
      if (onSubmit) {
        const { time, subjectOrSource } = buildEventDetails(
          category,
          fieldValues,
          subjects
        );
        await onSubmit({
          title: title.trim(),
          date: date.trim(),
          time,
          type: category,
          subjectOrSource,
          done: false,
        });
      }

      // 4. Reset form & close modal
      setTitle("");
      setFieldValues({});
      setErrors({});
      onClose();
    } catch (err) {
      console.warn("Failed to add reminder:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-md rounded-[28px] border p-6 sm:p-7 shadow-2xl max-h-[92vh] overflow-y-auto transition-all ${
          isLightMode
            ? "bg-[#F0F4F8] border-[#A1ACAC]/40 text-[#010101]"
            : "bg-[#14161C] border-white/10 text-white"
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          title="Close Modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <h3 className="text-xl font-bold tracking-tight text-white mb-1">
          Create New Reminder
        </h3>
        <p className="text-xs text-zinc-400 mb-5">
          Add a class, assignment deadline, or exam reminder to your schedule.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Always Show 1: Reminder Title */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-zinc-400">
                Reminder Title <span className="text-rose-400">*</span>
              </label>
              {errors.title && (
                <span className="text-[11px] text-rose-400 font-medium animate-in fade-in">
                  {errors.title}
                </span>
              )}
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder={activeCategoryConfig.titlePlaceholder}
              className={`w-full px-4 py-2.5 rounded-xl bg-white/5 border text-white text-sm transition-colors focus:outline-none placeholder:text-zinc-500 ${
                errors.title
                  ? "border-rose-500/80 focus:border-rose-500"
                  : "border-white/10 focus:border-[#D2F800]"
              }`}
            />
          </div>

          {/* Always Show 2 & 3: Category Type + Scheduled Date */}
          <div className="grid grid-cols-2 gap-3.5">
            {/* Category Type Dropdown */}
            <div>
              <label className="text-xs font-semibold text-zinc-400 block mb-1.5">
                Category Type
              </label>
              <select
                value={category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as CalendarEventType)
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#1A1D24] border border-white/10 text-white text-xs font-medium focus:outline-none focus:border-[#D2F800] transition-colors cursor-pointer"
              >
                {REMINDER_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value} className="bg-[#1A1D24] text-white">
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Scheduled Date Picker (Native) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-400">
                  Scheduled Date <span className="text-rose-400">*</span>
                </label>
              </div>
              <div className="relative">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl bg-white/5 border text-white text-xs font-medium focus:outline-none transition-colors [color-scheme:dark] ${
                    errors.date
                      ? "border-rose-500/80 focus:border-rose-500"
                      : "border-white/10 focus:border-[#D2F800]"
                  }`}
                />
              </div>
              {errors.date && (
                <p className="text-[11px] text-rose-400 font-medium mt-1 animate-in fade-in">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Dynamic Fields Section: Keyed by category for smooth fade & slide */}
          <div
            key={category}
            className="animate-field-fade-slide grid grid-cols-2 gap-3.5 pt-1"
          >
            {activeCategoryConfig.fields.map((field: ReminderFieldConfig) => {
              const value = fieldValues[field.key] || "";
              const fieldError = errors[field.key];
              const colClass = field.colSpan === 2 ? "col-span-2" : "col-span-1";

              return (
                <div key={field.key} className={colClass}>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      {field.label}{" "}
                      {field.required && (
                        <span className="text-rose-400">*</span>
                      )}
                    </label>
                  </div>

                  {/* Render based on field type */}
                  {field.type === "select" &&
                  !(field.isSubjectDropdown && subjectOptions.length === 0) ? (
                    <select
                      value={value}
                      onChange={(e) =>
                        handleFieldChange(field.key, e.target.value)
                      }
                      className={`w-full px-3 py-2.5 rounded-xl bg-[#1A1D24] border text-white text-xs font-medium focus:outline-none transition-colors cursor-pointer ${
                        fieldError
                          ? "border-rose-500/80 focus:border-rose-500"
                          : "border-white/10 focus:border-[#D2F800]"
                      }`}
                    >
                      {field.isSubjectDropdown ? (
                        subjectOptions.map((opt) => (
                          <option
                            key={opt.value}
                            value={opt.value}
                            className="bg-[#1A1D24] text-white"
                          >
                            {opt.label}
                          </option>
                        ))
                      ) : (
                        field.options?.map((opt) => (
                          <option
                            key={opt.value}
                            value={opt.value}
                            className="bg-[#1A1D24] text-white"
                          >
                            {opt.label}
                          </option>
                        ))
                      )}
                    </select>
                  ) : field.type === "time" ? (
                    <input
                      type="time"
                      value={value}
                      onChange={(e) =>
                        handleFieldChange(field.key, e.target.value)
                      }
                      className={`w-full px-3 py-2.5 rounded-xl bg-white/5 border text-white text-xs font-medium focus:outline-none transition-colors [color-scheme:dark] ${
                        fieldError
                          ? "border-rose-500/80 focus:border-rose-500"
                          : "border-white/10 focus:border-[#D2F800]"
                      }`}
                    />
                  ) : (
                    <input
                      type={field.type === "url" ? "url" : "text"}
                      value={value}
                      onChange={(e) =>
                        handleFieldChange(field.key, e.target.value)
                      }
                      placeholder={
                        field.placeholder ??
                        (field.isSubjectDropdown ? "Subject name" : undefined)
                      }
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-white/5 border text-white text-sm focus:outline-none transition-colors placeholder:text-zinc-500 ${
                        fieldError
                          ? "border-rose-500/80 focus:border-rose-500"
                          : "border-white/10 focus:border-[#D2F800]"
                      }`}
                    />
                  )}

                  {/* Field validation error message */}
                  {fieldError && (
                    <p className="text-[11px] text-rose-400 font-medium mt-1 animate-in fade-in flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{fieldError}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit Action Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-[#D2F800] text-black font-bold text-sm shadow-[0_0_20px_-2px_rgba(210,248,0,0.4)] hover:bg-[#bce000] active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Adding to Schedule..." : "Add to Daily Schedule"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

