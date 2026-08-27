"use client";

import { useMemo, useState } from "react";
import EntryPreviewModal, { type PreviewEntry } from "@/components/EntryPreview";
import LiveRefresh from "@/components/LiveRefresh";
import { StatusBadge } from "@/app/dashboard/MyEntriesTable";
import { DEPARTMENT_LIST, getDepartment } from "@/lib/departments";
import { formatDisplayDate } from "@/lib/dates";

type Staff = {
  id: number;
  name: string;
  department: string;
  designation: string;
  role: string;
};

type Entry = {
  id: number;
  employeeId: number;
  employeeName: string;
  department: string;
  entryDate: string;
  status: string;
  remarks: string;
  answers: Record<string, string>;
  sheetSynced: boolean;
};

export default function AdminBoard({
  staff,
  entries,
  today,
}: {
  staff: Staff[];
  entries: Entry[];
  today: string;
}) {
  const [department, setDepartment] = useState("all");
  const [employeeId, setEmployeeId] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<PreviewEntry | null>(null);

  const filtered = useMemo(
    () =>
      entries.filter((entry) => {
        if (department !== "all" && entry.department !== department) return false;
        if (employeeId !== "all" && String(entry.employeeId) !== employeeId) return false;
        if (from && entry.entryDate < from) return false;
        if (to && entry.entryDate > to) return false;
        if (query.trim()) {
          const text = `${entry.employeeName} ${Object.values(entry.answers).join(" ")}`.toLowerCase();
          if (!text.includes(query.trim().toLowerCase())) return false;
        }
        return true;
      }),
    [entries, department, employeeId, from, to, query],
  );

  const todayEntries = entries.filter((e) => e.entryDate === today);
  const submittedIds = new Set(todayEntries.map((e) => e.employeeId));
  const pendingToday = staff.filter((s) => s.role !== "admin" || s.department !== "admin").filter(
    (s) => !submittedIds.has(s.id) && s.name !== "Management (Admin View)",
  );
  const lateToday = todayEntries.filter((e) => e.status === "Late").length;

  const staffForFilter =
    department === "all" ? staff : staff.filter((s) => s.department === department);

  const exportHref = `/api/export?scope=all&department=${department}${from ? `&from=${from}` : ""}${
    to ? `&to=${to}` : ""
  }`;

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 p-6 text-white shadow-xl sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
            🛡️ Master admin view
          </span>
          <h1 className="mt-3 flex flex-wrap items-center gap-3 text-2xl font-black tracking-tight sm:text-3xl">
            Admin Dashboard
            <LiveRefresh />
          </h1>
          <p className="text-sm text-white/80">
            All departments — Accounts, Sales, Events, Creative, Operations & Admin.
          </p>
        </div>
        <a
          href={exportHref}
          className="rounded-2xl bg-white px-5 py-3.5 text-center text-sm font-black text-slate-900 shadow-lg transition hover:-translate-y-0.5"
        >
          ⬇ Export {department === "all" ? "master" : getDepartment(department).name} CSV
        </a>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total DSRs" value={String(entries.length)} />
        <Stat label="Submitted today" value={`${todayEntries.length}/${staff.length - 1}`} tone="good" />
        <Stat label="Pending today" value={String(pendingToday.length)} tone="warn" />
        <Stat label="Late today" value={String(lateToday)} tone={lateToday ? "bad" : "plain"} />
      </div>

      <div className="rounded-3xl border border-white/70 bg-white/90 p-4 shadow-sm backdrop-blur">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">
          Today&apos;s compliance · {formatDisplayDate(today)}
        </h2>
        <div className="flex flex-wrap gap-2">
          {staff
            .filter((s) => s.name !== "Management (Admin View)")
            .map((s) => {
              const done = submittedIds.has(s.id);
              return (
                <span
                  key={s.id}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    done
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {done ? "✓" : "•"} {s.name} · {getDepartment(s.department).name}
                </span>
              );
            })}
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/70 bg-white/90 shadow-sm backdrop-blur">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 p-3">
          <button
            onClick={() => {
              setDepartment("all");
              setEmployeeId("all");
            }}
            className={`rounded-xl px-3 py-2 text-sm font-semibold ${
              department === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            All ({entries.length})
          </button>
          {DEPARTMENT_LIST.map((d) => {
            const count = entries.filter((e) => e.department === d.key).length;
            return (
              <button
                key={d.key}
                onClick={() => {
                  setDepartment(d.key);
                  setEmployeeId("all");
                }}
                className={`rounded-xl px-3 py-2 text-sm font-semibold ${
                  department === d.key ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {d.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 p-3">
          <select
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">All employees</option>
            {staffForFilter.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            placeholder="Search client / text / name…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-[180px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Summary</th>
                <th className="px-4 py-3 text-right">Preview</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry) => {
                const dept = getDepartment(entry.department);
                const first = dept.fields[0];
                return (
                  <tr key={entry.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3 font-semibold">
                      {formatDisplayDate(entry.entryDate)}
                    </td>
                    <td className="px-4 py-3">{entry.employeeName}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${dept.chip}`}>
                        {dept.name}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={entry.status} />
                    </td>
                    <td className="max-w-[280px] px-4 py-3 text-slate-600">
                      <span className="line-clamp-2">{entry.answers[first.key] || "—"}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() =>
                          setPreview({
                            employeeName: entry.employeeName,
                            department: entry.department,
                            entryDate: entry.entryDate,
                            status: entry.status,
                            remarks: entry.remarks,
                            answers: entry.answers,
                          })
                        }
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        👁 View
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No DSR entries match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <EntryPreviewModal entry={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "plain",
}: {
  label: string;
  value: string;
  tone?: "plain" | "good" | "warn" | "bad";
}) {
  const toneClass =
    tone === "good"
      ? "text-emerald-700"
      : tone === "warn"
        ? "text-amber-700"
        : tone === "bad"
          ? "text-red-700"
          : "text-slate-900";
  return (
    <div className="rounded-3xl border border-white/70 bg-white/90 p-4 shadow-sm backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1 text-xl font-bold ${toneClass}`}>{value}</p>
    </div>
  );
}
