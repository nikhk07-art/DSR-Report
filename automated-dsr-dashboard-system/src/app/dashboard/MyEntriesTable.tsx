"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import EntryPreviewModal, { type PreviewEntry } from "@/components/EntryPreview";
import { getDepartment } from "@/lib/departments";
import { formatDisplayDate } from "@/lib/dates";

type Entry = {
  id: number;
  entryDate: string;
  status: string;
  remarks: string;
  answers: Record<string, string>;
  sheetSynced: boolean;
  updatedAt: string;
};

export default function MyEntriesTable({
  entries,
  employeeName,
  department,
  departmentName,
}: {
  entries: Entry[];
  employeeName: string;
  department: string;
  departmentName: string;
}) {
  const dept = useMemo(() => getDepartment(department), [department]);
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [preview, setPreview] = useState<PreviewEntry | null>(null);

  const columns = dept.fields.slice(0, 4);

  const filtered = entries.filter((entry) => {
    if (from && entry.entryDate < from) return false;
    if (to && entry.entryDate > to) return false;
    if (!query.trim()) return true;
    const haystack = Object.values(entry.answers).join(" ").toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });

  return (
    <div className="overflow-hidden rounded-3xl border border-white/70 bg-white/90 shadow-sm backdrop-blur">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <input
            placeholder="Search my DSR text…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900 sm:w-56"
          />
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
        </div>
        <a
          href={`/api/export?scope=mine&department=${department}`}
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-center text-sm font-bold text-white transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          ⬇ Download my data (Google-Sheet format CSV)
        </a>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              {columns.map((c) => (
                <th key={c.key} className="px-4 py-3">
                  {c.label.replace(/^\d+\.\s*/, "")}
                </th>
              ))}
              <th className="px-4 py-3">Sheet</th>
              <th className="px-4 py-3 text-right">Preview</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((entry) => (
              <tr key={entry.id} className="border-t border-slate-100 align-top hover:bg-slate-50">
                <td className="whitespace-nowrap px-4 py-3 font-semibold">
                  {formatDisplayDate(entry.entryDate)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={entry.status} />
                </td>
                {columns.map((c) => (
                  <td key={c.key} className="max-w-[220px] px-4 py-3 text-slate-600">
                    <span className="line-clamp-2">{entry.answers[c.key] || "—"}</span>
                  </td>
                ))}
                <td className="px-4 py-3 text-xs text-slate-500">
                  {entry.sheetSynced ? "Synced" : "Saved"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/dsr?date=${entry.entryDate}&edit=1`}
                    className="mr-1.5 inline-block rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                  >
                    ✎ Edit
                  </Link>
                  <button
                    onClick={() =>
                      setPreview({
                        employeeName,
                        department,
                        entryDate: entry.entryDate,
                        status: entry.status,
                        remarks: entry.remarks,
                        answers: entry.answers,
                      })
                    }
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-slate-700"
                  >
                    👁 View
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={columns.length + 4} className="px-4 py-10 text-center text-slate-500">
                  No DSR found. Fill today&apos;s {departmentName} DSR to see it here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 p-3 md:hidden">
        {filtered.map((entry) => (
          <button
            key={entry.id}
            onClick={() =>
              setPreview({
                employeeName,
                department,
                entryDate: entry.entryDate,
                status: entry.status,
                remarks: entry.remarks,
                answers: entry.answers,
              })
            }
            className="card-hover rounded-2xl border border-slate-200 bg-white p-3.5 text-left shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold">{formatDisplayDate(entry.entryDate)}</span>
              <StatusBadge status={entry.status} />
            </div>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">
              {entry.answers[dept.fields[0].key] || "—"}
            </p>
            <span className="mt-2 flex items-center gap-3 text-xs font-semibold">
              <span className="text-slate-900 underline">Tap to preview</span>
              <Link
                href={`/dsr?date=${entry.entryDate}&edit=1`}
                onClick={(e) => e.stopPropagation()}
                className="rounded-lg border border-slate-300 px-2.5 py-1 text-slate-700"
              >
                ✎ Edit
              </Link>
            </span>
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="px-2 py-8 text-center text-sm text-slate-500">No DSR yet.</p>
        )}
      </div>

      <EntryPreviewModal entry={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "On time"
      ? "bg-emerald-100 text-emerald-800"
      : status === "Late"
        ? "bg-red-100 text-red-700"
        : status === "Early"
          ? "bg-sky-100 text-sky-700"
          : "bg-slate-100 text-slate-600";
  return <span className={`rounded-full px-2 py-1 text-xs font-semibold ${tone}`}>{status}</span>;
}
