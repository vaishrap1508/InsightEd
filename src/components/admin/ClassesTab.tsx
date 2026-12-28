"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  AdminClass,
  AdminOverview,
  AdminSubject,
  changeTeacher,
  createClass,
  createSubject,
  deleteClass,
  deleteSubject,
} from "@/lib/api/admin";
import { DataTable, Field, INPUT, PRIMARY_BUTTON } from "@/components/staff/ui";
import type { RunAction } from "@/components/admin/FacultyTab";

const EMPTY_CLASS = { subjectId: "", section: "", facultyId: "" };
const EMPTY_SUBJECT = { code: "", name: "", credits: "3", semester: "7", hasLab: false };
const DELETE_BUTTON = "p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 disabled:opacity-40";

export function ClassesTab({
  data,
  isBusy,
  run,
}: {
  data: AdminOverview;
  isBusy: boolean;
  run: RunAction;
}) {
  const [klass, setKlass] = useState(EMPTY_CLASS);
  const [subject, setSubject] = useState(EMPTY_SUBJECT);
  const activeFaculty = data.faculty.filter((f) => f.isActive);

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const added = await run(
      () =>
        createClass({
          subject_id: Number(klass.subjectId),
          section: klass.section,
          faculty_id: Number(klass.facultyId),
        }),
      "Class assigned. The teacher can now add students to it."
    );
    if (added) setKlass(EMPTY_CLASS);
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const added = await run(
      () =>
        createSubject({
          code: subject.code,
          name: subject.name,
          credits: Number(subject.credits),
          semester: Number(subject.semester),
          has_lab: subject.hasLab,
        }),
      `Added ${subject.name.trim()}.`
    );
    if (added) setSubject(EMPTY_SUBJECT);
  };

  const handleTeacher = (c: AdminClass, facultyId: number) => {
    const name = data.faculty.find((f) => f.id === facultyId)?.name;
    run(
      () => changeTeacher(c.id, facultyId),
      `${c.subjectCode} section ${c.section} is now taught by ${name}.`
    );
  };

  const handleDeleteClass = (c: AdminClass) => {
    if (
      window.confirm(
        `Remove ${c.subjectCode} section ${c.section} from its teacher? Students keep their marks and attendance.`
      )
    )
      run(() => deleteClass(c.id), `Removed ${c.subjectCode} section ${c.section}.`);
  };

  const handleDeleteSubject = (s: AdminSubject) => {
    if (window.confirm(`Delete ${s.code} ${s.name}?`))
      run(() => deleteSubject(s.id), `Deleted ${s.code}.`);
  };

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-base font-bold">Classes</h2>
        <form onSubmit={handleAddClass} className="flex flex-wrap items-end gap-3">
          <Field label="Subject">
            <select
              required
              value={klass.subjectId}
              onChange={(e) => setKlass((k) => ({ ...k, subjectId: e.target.value }))}
              className={`${INPUT} w-64`}
            >
              <option value="">Choose a subject</option>
              {data.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} {s.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Section">
            <input
              required
              maxLength={5}
              value={klass.section}
              onChange={(e) => setKlass((k) => ({ ...k, section: e.target.value }))}
              placeholder="A"
              className={`${INPUT} w-20 uppercase placeholder:normal-case`}
            />
          </Field>
          <Field label="Teacher">
            <select
              required
              value={klass.facultyId}
              onChange={(e) => setKlass((k) => ({ ...k, facultyId: e.target.value }))}
              className={`${INPUT} w-52`}
            >
              <option value="">Choose a teacher</option>
              {activeFaculty.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </Field>
          <button type="submit" disabled={isBusy} className={PRIMARY_BUTTON}>
            <Plus className="w-4 h-4" /> Assign class
          </button>
        </form>

        <DataTable headers={["Subject", "Section", "Students", "Teacher", "Remove"]}>
          {data.classes.map((c) => {
            const label = `${c.subjectCode} section ${c.section}`;
            return (
              <tr key={c.id}>
                <td>
                  <span className="block font-semibold text-white">{c.subjectName}</span>
                  <span className="block text-zinc-500">{c.subjectCode}</span>
                </td>
                <td>{c.section}</td>
                <td className="tabular-nums">{c.studentCount}</td>
                <td>
                  <select
                    value={c.facultyId}
                    disabled={isBusy}
                    onChange={(e) => handleTeacher(c, Number(e.target.value))}
                    aria-label={`Teacher for ${label}`}
                    className={`${INPUT} w-52`}
                  >
                    {data.faculty
                      .filter((f) => f.isActive || f.id === c.facultyId)
                      .map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                          {f.isActive ? "" : " (account off)"}
                        </option>
                      ))}
                  </select>
                </td>
                <td>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDeleteClass(c)}
                    aria-label={`Remove ${label}`}
                    className={DELETE_BUTTON}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            );
          })}
        </DataTable>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-base font-bold">Subjects</h2>
        <form onSubmit={handleAddSubject} className="flex flex-wrap items-end gap-3">
          <Field label="Code">
            <input
              required
              maxLength={20}
              value={subject.code}
              onChange={(e) => setSubject((s) => ({ ...s, code: e.target.value }))}
              placeholder="CS706"
              className={`${INPUT} w-28`}
            />
          </Field>
          <Field label="Subject name">
            <input
              required
              maxLength={120}
              value={subject.name}
              onChange={(e) => setSubject((s) => ({ ...s, name: e.target.value }))}
              className={`${INPUT} w-64`}
            />
          </Field>
          <Field label="Credits">
            <input
              required
              type="number"
              min={1}
              max={10}
              value={subject.credits}
              onChange={(e) => setSubject((s) => ({ ...s, credits: e.target.value }))}
              className={`${INPUT} w-20`}
            />
          </Field>
          <Field label="Semester">
            <input
              required
              type="number"
              min={1}
              max={8}
              value={subject.semester}
              onChange={(e) => setSubject((s) => ({ ...s, semester: e.target.value }))}
              className={`${INPUT} w-20`}
            />
          </Field>
          <label className="flex items-center gap-2 text-xs text-zinc-300 py-2">
            <input
              type="checkbox"
              checked={subject.hasLab}
              onChange={(e) => setSubject((s) => ({ ...s, hasLab: e.target.checked }))}
              className="accent-[#D2F800]"
            />
            Has lab
          </label>
          <button type="submit" disabled={isBusy} className={PRIMARY_BUTTON}>
            <Plus className="w-4 h-4" /> Add subject
          </button>
        </form>

        <DataTable headers={["Subject", "Semester", "Credits", "Lab", "Delete"]}>
          {data.subjects.map((s) => (
            <tr key={s.id}>
              <td>
                <span className="block font-semibold text-white">{s.name}</span>
                <span className="block text-zinc-500">{s.code}</span>
              </td>
              <td>{s.semester}</td>
              <td>{s.credits}</td>
              <td>{s.hasLab ? "Yes" : "No"}</td>
              <td>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDeleteSubject(s)}
                  aria-label={`Delete ${s.code}`}
                  className={DELETE_BUTTON}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </div>
  );
}
