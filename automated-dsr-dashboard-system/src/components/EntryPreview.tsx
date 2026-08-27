"use client";

import { getDepartment } from "@/lib/departments";
import { formatDisplayDate } from "@/lib/dates";

export type PreviewEntry = {
  employeeName: string;
  department: string;
  entryDate: string;
  status?: string;
  remarks?: string;
  answers: Record<string, string>;
};

export function EntryPreviewCard({ entry }: { entry: PreviewEntry }) {
  const dept = getDepartment(entry.department);
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className={`${dept.accent} px-5 py-4 text-white`}>
        <h3 className="text-base font-bold tracking-wide sm:text-lg">
          {dept.formTitle} <span className="font-normal opacity-80">· Daily 6:00 PM – 6:30 PM</span>
        </h3>
        <p className="mt-1 text-xs opacity-90">
          Subject: {dept.name} DSR — {entry.employeeName} — {formatDisplayDate(entry.entryDate)}
        </p>
      </div>

      <table className="w-full table-fixed border-collapse text-sm">
        <tbody>
          <tr className="border-b border-slate-200 bg-slate-50">
            <td className="w-1/2 px-4 py-2 font-semibold text-slate-700 sm:w-2/5">Name</td>
            <td className="px-4 py-2">{entry.employeeName}</td>
          </tr>
          <tr className="border-b border-slate-200 bg-slate-50">
            <td className="px-4 py-2 font-semibold text-slate-700">Date</td>
            <td className="px-4 py-2">{formatDisplayDate(entry.entryDate)}</td>
          </tr>
          {entry.status && (
            <tr className="border-b border-slate-200 bg-slate-50">
              <td className="px-4 py-2 font-semibold text-slate-700">Submission</td>
              <td className="px-4 py-2">{entry.status}</td>
            </tr>
          )}
          {dept.fields.map((field, index) => (
            <tr key={field.key} className={index % 2 ? "bg-white" : "bg-slate-50/60"}>
              <td className="border-b border-slate-100 px-4 py-2 align-top font-semibold text-slate-800">
                {field.label}
              </td>
              <td className="border-b border-slate-100 px-4 py-2 align-top whitespace-pre-wrap italic text-slate-700">
                {entry.answers?.[field.key]?.trim() ? entry.answers[field.key] : "—"}
              </td>
            </tr>
          ))}
          {entry.remarks ? (
            <tr>
              <td className="px-4 py-2 align-top font-semibold text-slate-800">Remarks</td>
              <td className="px-4 py-2 align-top whitespace-pre-wrap italic text-slate-700">
                {entry.remarks}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

export default function EntryPreviewModal({
  entry,
  onClose,
}: {
  entry: PreviewEntry | null;
  onClose: () => void;
}) {
  if (!entry) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/60 p-3 sm:p-8"
      onClick={onClose}
    >
      <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow"
          >
            ✕ Close preview
          </button>
        </div>
        <EntryPreviewCard entry={entry} />
        <div className="h-8" />
      </div>
    </div>
  );
}
