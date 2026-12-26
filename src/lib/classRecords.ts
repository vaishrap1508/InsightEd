import { ClassRecord, ClassStudent } from "@/lib/api/faculty";

export type RecordField = keyof ClassRecord;
/** Cell values as typed. An empty string means "not entered". */
export type Draft = Record<RecordField, string>;

export interface FieldConfig {
  key: RecordField;
  label: string;
  max: number;
  whole: boolean;
  lab?: boolean;
  /** For attended counts: the field holding the number of classes held. */
  heldKey?: RecordField;
}

export const RECORD_FIELDS: FieldConfig[] = [
  { key: "mid1", label: "Mid 1", max: 30, whole: false },
  { key: "mid2", label: "Mid 2", max: 30, whole: false },
  { key: "assignment", label: "Assignment", max: 10, whole: false },
  { key: "theory_attended", label: "Theory attended", max: 300, whole: true, heldKey: "theory_held" },
  { key: "theory_held", label: "Theory held", max: 300, whole: true },
  { key: "lab_attended", label: "Lab attended", max: 300, whole: true, lab: true, heldKey: "lab_held" },
  { key: "lab_held", label: "Lab held", max: 300, whole: true, lab: true },
];

export function toDraft(s: ClassStudent): Draft {
  const mark = (v: number | null) => (v === null ? "" : String(v));
  // Nothing held yet reads better as blank than as 0 of 0.
  const count = (v: number, held: number) => (held === 0 ? "" : String(v));
  return {
    mid1: mark(s.mid1),
    mid2: mark(s.mid2),
    assignment: mark(s.assignment),
    theory_held: count(s.theory_held, s.theory_held),
    theory_attended: count(s.theory_attended, s.theory_held),
    lab_held: count(s.lab_held, s.lab_held),
    lab_attended: count(s.lab_attended, s.lab_held),
  };
}

const markOrNull = (v: string) => (v.trim() === "" ? null : Number(v));

export function toRecord(d: Draft): ClassRecord {
  return {
    mid1: markOrNull(d.mid1),
    mid2: markOrNull(d.mid2),
    assignment: markOrNull(d.assignment),
    theory_held: Number(d.theory_held),
    theory_attended: Number(d.theory_attended),
    lab_held: Number(d.lab_held),
    lab_attended: Number(d.lab_attended),
  };
}

export function isChanged(d: Draft, s: ClassStudent): boolean {
  const saved = toDraft(s);
  return RECORD_FIELDS.some(({ key }) => d[key].trim() !== saved[key]);
}

/** Error message for one cell, or null when it is fine. */
export function cellError(field: FieldConfig, d: Draft): string | null {
  const raw = d[field.key].trim();
  if (raw !== "") {
    if (!/^\d+(\.\d+)?$/.test(raw)) return `${field.label} must be a number`;
    if (field.whole && !/^\d+$/.test(raw)) return `${field.label} must be a whole number`;
    if (Number(raw) > field.max) return `${field.label} can't be more than ${field.max}`;
  }
  if (field.heldKey) {
    const held = d[field.heldKey].trim();
    if (raw === "" && Number(held) > 0) return `Enter ${field.label.toLowerCase()}`;
    if (Number(raw) > Number(held)) return `${field.label} is more than classes held`;
  }
  return null;
}

export function attendancePercent(d: Draft): number | null {
  const held = Number(d.theory_held) + Number(d.lab_held);
  const attended = Number(d.theory_attended) + Number(d.lab_attended);
  if (!held || Number.isNaN(held) || Number.isNaN(attended)) return null;
  return Math.round((1000 * attended) / held) / 10;
}

// ---------- CSV ----------

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  row.push(cell);
  rows.push(row);
  return rows
    .map((r) => r.map((v) => v.trim()))
    .filter((r) => r.some((v) => v !== ""));
}

const headerKey = (h: string) => h.toLowerCase().replace(/[^a-z0-9]/g, "");

export interface CsvImport {
  /** Values to put in the table, by student id. Blank cells are left out. */
  updates: Map<number, Partial<Draft>>;
  notes: string[];
}

export function readClassCsv(
  text: string,
  students: ClassStudent[],
  fields: FieldConfig[]
): CsvImport {
  const [header, ...rows] = parseCsv(text);
  const keys = (header ?? []).map(headerKey);
  const rollCol = keys.findIndex((k) => ["rollno", "roll", "rollnumber"].includes(k));
  if (rollCol < 0) {
    throw new Error('The first row needs a "roll_no" column. Download the CSV to see the format.');
  }
  const columns = fields
    .map((f) => ({ key: f.key, col: keys.indexOf(headerKey(f.key)) }))
    .filter((c) => c.col >= 0);
  if (columns.length === 0) {
    throw new Error("No marks or attendance columns found. Download the CSV to see the format.");
  }

  const byRoll = new Map(students.map((s) => [s.rollNo.toUpperCase(), s.studentId]));
  const updates: CsvImport["updates"] = new Map();
  const unknown: string[] = [];
  const repeated: string[] = [];
  for (const row of rows) {
    const roll = (row[rollCol] ?? "").toUpperCase();
    const id = byRoll.get(roll);
    if (id === undefined) {
      unknown.push(roll || "(blank)");
      continue;
    }
    if (updates.has(id)) {
      repeated.push(roll);
      continue;
    }
    const values: Partial<Draft> = {};
    for (const { key, col } of columns) {
      if (row[col]) values[key] = row[col];
    }
    updates.set(id, values);
  }

  const notes: string[] = [];
  if (unknown.length) notes.push(`Not in this class, skipped: ${unknown.join(", ")}`);
  if (repeated.length) notes.push(`Listed twice, first row used: ${repeated.join(", ")}`);
  return { updates, notes };
}

export function buildClassCsv(
  students: ClassStudent[],
  drafts: Record<number, Draft>,
  fields: FieldConfig[]
): string {
  const escape = (value: string) => {
    // Student names are user input: stop spreadsheets running them as formulas.
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const lines = [["roll_no", "name", ...fields.map((f) => f.key)]];
  for (const s of students) {
    const d = drafts[s.studentId] ?? toDraft(s);
    lines.push([s.rollNo, s.name, ...fields.map((f) => d[f.key])]);
  }
  return lines.map((l) => l.map(escape).join(",")).join("\r\n");
}
