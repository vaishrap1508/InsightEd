import { CalendarEventType, SubjectCourse } from "@/types/student";

export type FieldInputType = "text" | "time" | "date" | "select" | "url";

export interface ReminderFieldOption {
  value: string;
  label: string;
}

export interface ReminderFieldConfig {
  key: string;
  label: string;
  type: FieldInputType;
  placeholder?: string;
  options?: ReminderFieldOption[];
  isSubjectDropdown?: boolean;
  required: boolean;
  colSpan?: 1 | 2; // 1 = half width (1 col), 2 = full width (2 cols)
  defaultValue?: string;
}

export interface ReminderCategoryConfig {
  label: string;
  titlePlaceholder: string;
  fields: ReminderFieldConfig[];
}

export const REMINDER_CATEGORIES: { value: CalendarEventType; label: string }[] = [
  { value: "class", label: "Class" },
  { value: "assignment", label: "Assignment" },
  { value: "exam", label: "Exam" },
  { value: "placement", label: "Placement" },
  { value: "event", label: "Event" },
];

/**
 * Single Configuration Object: Category -> Dynamic Form Fields
 * Easily extensible for new categories or field requirements.
 */
export const REMINDER_CATEGORY_CONFIG: Record<CalendarEventType, ReminderCategoryConfig> = {
  class: {
    label: "Class",
    titlePlaceholder: "e.g. Computer Vision Lab",
    fields: [
      {
        key: "subject",
        label: "Subject",
        type: "select",
        isSubjectDropdown: true,
        required: true,
        colSpan: 2,
      },
      {
        key: "startTime",
        label: "Start Time",
        type: "time",
        required: true,
        colSpan: 1,
        defaultValue: "09:30",
      },
      {
        key: "endTime",
        label: "End Time",
        type: "time",
        required: true,
        colSpan: 1,
        defaultValue: "10:30",
      },
      {
        key: "room",
        label: "Room / Lab no.",
        type: "text",
        placeholder: "e.g. Lab 3 or Room 402",
        required: true,
        colSpan: 2,
      },
    ],
  },
  assignment: {
    label: "Assignment",
    titlePlaceholder: "e.g. NNDL Assignment 3",
    fields: [
      {
        key: "subject",
        label: "Subject",
        type: "select",
        isSubjectDropdown: true,
        required: true,
        colSpan: 2,
      },
      {
        key: "dueTime",
        label: "Due Time",
        type: "time",
        required: true,
        colSpan: 1,
        defaultValue: "23:59",
      },
      {
        key: "submissionMode",
        label: "Submission Mode",
        type: "select",
        options: [
          { value: "Online", label: "Online" },
          { value: "Offline", label: "Offline" },
        ],
        required: true,
        colSpan: 1,
        defaultValue: "Online",
      },
      {
        key: "priority",
        label: "Priority",
        type: "select",
        options: [
          { value: "High", label: "High" },
          { value: "Medium", label: "Medium" },
          { value: "Low", label: "Low" },
        ],
        required: true,
        colSpan: 2,
        defaultValue: "Medium",
      },
    ],
  },
  exam: {
    label: "Exam",
    titlePlaceholder: "e.g. Mid-II Exam",
    fields: [
      {
        key: "subject",
        label: "Subject",
        type: "select",
        isSubjectDropdown: true,
        required: true,
        colSpan: 2,
      },
      {
        key: "examType",
        label: "Exam Type",
        type: "select",
        options: [
          { value: "Mid-I", label: "Mid-I" },
          { value: "Mid-II", label: "Mid-II" },
          { value: "Semester", label: "Semester" },
          { value: "Lab", label: "Lab" },
          { value: "Quiz", label: "Quiz" },
        ],
        required: true,
        colSpan: 1,
        defaultValue: "Mid-II",
      },
      {
        key: "startTime",
        label: "Start Time",
        type: "time",
        required: true,
        colSpan: 1,
        defaultValue: "10:00",
      },
      {
        key: "examHall",
        label: "Exam Hall / Room",
        type: "text",
        placeholder: "e.g. Hall B-302",
        required: true,
        colSpan: 2,
      },
    ],
  },
  placement: {
    label: "Placement",
    titlePlaceholder: "e.g. TCS NQT Round 1",
    fields: [
      {
        key: "companyName",
        label: "Company Name",
        type: "text",
        placeholder: "e.g. TCS, Amazon, Google",
        required: true,
        colSpan: 1,
      },
      {
        key: "round",
        label: "Round",
        type: "select",
        options: [
          { value: "Aptitude", label: "Aptitude" },
          { value: "Coding", label: "Coding" },
          { value: "Technical", label: "Technical" },
          { value: "HR", label: "HR" },
          { value: "Drive", label: "Drive" },
        ],
        required: true,
        colSpan: 1,
        defaultValue: "Technical",
      },
      {
        key: "time",
        label: "Time",
        type: "time",
        required: true,
        colSpan: 1,
        defaultValue: "14:00",
      },
      {
        key: "mode",
        label: "Mode",
        type: "select",
        options: [
          { value: "Online", label: "Online" },
          { value: "On-campus", label: "On-campus" },
        ],
        required: true,
        colSpan: 1,
        defaultValue: "Online",
      },
      {
        key: "link",
        label: "Link (optional)",
        type: "url",
        placeholder: "e.g. https://meet.google.com/xyz",
        required: false,
        colSpan: 2,
      },
    ],
  },
  event: {
    label: "Event",
    titlePlaceholder: "e.g. Technical Hackathon 2026",
    fields: [
      {
        key: "organizer",
        label: "Event Name / Organizer",
        type: "text",
        placeholder: "e.g. ACM Student Chapter",
        required: true,
        colSpan: 2,
      },
      {
        key: "startTime",
        label: "Start Time",
        type: "time",
        required: true,
        colSpan: 1,
        defaultValue: "16:00",
      },
      {
        key: "venue",
        label: "Venue",
        type: "text",
        placeholder: "e.g. Main Auditorium",
        required: true,
        colSpan: 1,
      },
    ],
  },
};

/**
 * Format a 24-hour time string ("HH:MM") into 12-hour AM/PM format ("hh:mm AM/PM").
 */
export function formatTime12h(time24: string): string {
  if (!time24) return "";
  const parts = time24.split(":");
  if (parts.length < 2) return time24;
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  if (isNaN(hours)) return time24;
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours === 0 ? 12 : hours;
  return `${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
}

/**
 * Construct composite display strings for time and subject/source
 * to be saved into the CalendarEvent structure.
 */
export function buildEventDetails(
  category: CalendarEventType,
  values: Record<string, string>,
  subjects?: SubjectCourse[]
): { time: string; subjectOrSource: string } {
  // Helper to get clean subject label
  const getSubjectLabel = (rawSubject?: string) => {
    if (!rawSubject) return "General Subject";
    return rawSubject;
  };

  switch (category) {
    case "class": {
      const start12 = formatTime12h(values.startTime || "09:30");
      const end12 = values.endTime ? formatTime12h(values.endTime) : "";
      const timeStr = end12 ? `${start12} - ${end12}` : start12;
      const roomStr = values.room ? ` · ${values.room}` : "";
      return {
        time: timeStr,
        subjectOrSource: `${getSubjectLabel(values.subject)}${roomStr}`,
      };
    }
    case "assignment": {
      const due12 = formatTime12h(values.dueTime || "23:59");
      const mode = values.submissionMode || "Online";
      const priority = values.priority ? ` · ${values.priority} Priority` : "";
      return {
        time: due12,
        subjectOrSource: `${getSubjectLabel(values.subject)} · ${mode}${priority}`,
      };
    }
    case "exam": {
      const start12 = formatTime12h(values.startTime || "10:00");
      const examType = values.examType || "Exam";
      const hall = values.examHall ? ` (${values.examHall})` : "";
      return {
        time: start12,
        subjectOrSource: `${getSubjectLabel(values.subject)} · ${examType}${hall}`,
      };
    }
    case "placement": {
      const time12 = formatTime12h(values.time || "10:00");
      const company = values.companyName || "Placement Drive";
      const round = values.round || "Technical";
      const mode = values.mode || "Online";
      return {
        time: time12,
        subjectOrSource: `${company} (${round} · ${mode})`,
      };
    }
    case "event": {
      const start12 = formatTime12h(values.startTime || "16:00");
      const organizer = values.organizer || "Campus Event";
      const venue = values.venue ? ` · ${values.venue}` : "";
      return {
        time: start12,
        subjectOrSource: `${organizer}${venue}`,
      };
    }
  }
}

