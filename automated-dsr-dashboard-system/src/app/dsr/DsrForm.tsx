"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { EntryPreviewCard } from "@/components/EntryPreview";
import { getDepartment } from "@/lib/departments";
import { formatDisplayDate } from "@/lib/dates";

type Existing = Record<string, { answers: Record<string, string>; remarks: string; status: string }>;

type Props = {
  employeeName: string;
  department: string;
  today: string;
  existing: Existing;
  initialDate: string;
  startInEdit: boolean;
};

export default function DsrForm({
  employeeName,
  department,
  today,
  existing,
  initialDate,
  startInEdit,
}: Props) {
  const router = useRouter();
  const dept = useMemo(() => getDepartment(department), [department]);

  const [saved, setSaved] = useState<Existing>(existing);
  const [entryDate, setEntryDate] = useState(initialDate);
  const [editing, setEditing] = useState(startInEdit || !existing[initialDate]);
  const [answers, setAnswers] = useState<Record<string, string>>(
    startInEdit ? { ...(existing[initialDate]?.answers ?? {}) } : {},
  );
  const [remarks, setRemarks] = useState(startInEdit ? (existing[initialDate]?.remarks ?? "") : "");
  const [showPreview, setShowPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [sheetOk, setSheetOk] = useState<boolean | null>(null);
  const [error, setError] = useState("");

  const record = saved[entryDate] ?? null;
  const filledCount = dept.fields.filter((f) => (answers[f.key] ?? "").trim().length > 0).length;

  function changeDate(next: string) {
    setEntryDate(next);
    setError("");
    setJustSaved(false);
    setShowPreview(false);
    setEditing(!saved[next]);
    setAnswers({});
    setRemarks("");
  }

  function startEditing() {
    // Load the stored values so a mistake can be corrected in place.
    setAnswers({ ...(record?.answers ?? {}) });
    setRemarks(record?.remarks ?? "");
    setEditing(true);
    setJustSaved(false);
    setShowPreview(false);
    setError("");
  }

  function cancelEditing() {
    setEditing(false);
    setShowPreview(false);
    setError("");
  }

  function update(key: string, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/dsr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entryDate, answers, remarks }),
    });
    const data = (await res.json()) as {
      error?: string;
      entry?: { status: string };
      sheet?: { ok: boolean; error?: string };
    };
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Could not save your DSR.");
      return;
    }
    setSaved((prev) => ({
      ...prev,
      [entryDate]: { answers: { ...answers }, remarks, status: data.entry?.status ?? "Saved" },
    }));
    setSheetOk(data.sheet?.ok ?? null);
    setJustSaved(true);
    setEditing(false);
    setShowPreview(false);
    router.refresh();
  }

  /* ---------------- Submitted (locked) view ---------------- */
  if (!editing && record) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div
          className={`animate-rise rounded-3xl border p-6 text-center shadow-sm ${
            justSaved ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"
          }`}
        >
          <div
            className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl text-3xl text-white shadow-lg ${
              justSaved ? "bg-emerald-600" : "bg-slate-900"
            }`}
          >
            ✓
          </div>
          <h1 className="mt-4 text-2xl font-black tracking-tight">
            {justSaved ? "DSR submitted successfully" : "DSR already submitted"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {dept.icon} {dept.name} DSR for <strong>{formatDisplayDate(entryDate)}</strong> is recorded
            {justSaved && sheetOk === true ? " and written to the Google Sheet" : ""}.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Status: <strong>{record.status}</strong> · The form is closed so nothing gets submitted
            twice.
          </p>

          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <button
              onClick={startEditing}
              className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-black text-white shadow transition hover:-translate-y-0.5"
            >
              ✎ Rectify / edit this DSR
            </button>
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
            >
              📈 Go to My Dashboard
            </Link>
          </div>

          <div className="mt-5 border-t border-slate-200 pt-4 text-left">
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Fill / view another date
            </label>
            <input
              type="date"
              value={entryDate}
              max={today}
              onChange={(e) => changeDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-slate-900 sm:w-56"
            />
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            What you submitted
          </p>
          <EntryPreviewCard
            entry={{
              employeeName,
              department,
              entryDate,
              status: record.status,
              remarks: record.remarks,
              answers: record.answers,
            }}
          />
        </div>
      </div>
    );
  }

  /* ---------------- Form (new or rectify) view ---------------- */
  const isRectify = Boolean(record);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <div>
        <div className={`bg-gradient-to-r ${dept.gradient} rounded-t-3xl px-5 py-5 text-white shadow-lg`}>
          <h1 className="text-lg font-black tracking-wide">
            {dept.icon} {dept.formTitle}
          </h1>
          <p className="text-xs opacity-90">Daily — strictly between 6:00 PM and 6:30 PM</p>
        </div>

        <div className="space-y-4 rounded-b-3xl border border-t-0 border-white/70 bg-white/90 p-5 shadow-sm backdrop-blur">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Name
              </label>
              <input
                value={employeeName}
                readOnly
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-base"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                DSR Date
              </label>
              <input
                type="date"
                value={entryDate}
                max={today}
                onChange={(e) => changeDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-slate-900"
              />
            </div>
          </div>

          {isRectify && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-900">
              <span>
                ✎ Rectify mode — correcting your DSR of {formatDisplayDate(entryDate)}. Saving replaces
                the same record and the same Google Sheet row (no new row is created).
              </span>
              <button
                onClick={cancelEditing}
                className="ml-auto rounded-lg bg-white px-2.5 py-1 font-bold text-slate-700"
              >
                ✕ Cancel
              </button>
            </div>
          )}

          {dept.fields.map((field) => (
            <div key={field.key}>
              <label className="mb-1 block text-sm font-semibold text-slate-800">{field.label}</label>
              {field.type === "yesno" ? (
                <div className="flex gap-2">
                  {["Yes", "No", "NA"].map((option) => (
                    <button
                      type="button"
                      key={option}
                      onClick={() => update(field.key, option)}
                      className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                        answers[field.key] === option
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ) : field.type === "text" ? (
                <input
                  value={answers[field.key] ?? ""}
                  placeholder={field.placeholder}
                  onChange={(e) => update(field.key, e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-slate-900"
                />
              ) : (
                <textarea
                  value={answers[field.key] ?? ""}
                  placeholder={field.placeholder}
                  rows={2}
                  onChange={(e) => update(field.key, e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-slate-900"
                />
              )}
            </div>
          ))}

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-800">
              Remarks (optional)
            </label>
            <textarea
              value={remarks}
              rows={2}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-slate-900"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>
          )}

          <div className="sticky bottom-0 -mx-5 flex flex-col gap-2 border-t border-slate-200 bg-white px-5 py-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="flex-1 rounded-xl border border-slate-900 px-4 py-3 text-base font-semibold text-slate-900 hover:bg-slate-50"
            >
              👁 Preview ({filledCount}/{dept.fields.length} filled)
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={busy || filledCount === 0}
              className="flex-1 rounded-xl bg-slate-900 px-4 py-3 text-base font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {busy ? "Saving…" : isRectify ? "Save correction" : "Submit DSR"}
            </button>
          </div>
        </div>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Live preview</h2>
          <button
            onClick={() => setShowPreview((v) => !v)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
          >
            {showPreview ? "Hide" : "Show"}
          </button>
        </div>
        {showPreview ? (
          <>
            <EntryPreviewCard entry={{ employeeName, department, entryDate, answers, remarks }} />
            <button
              type="button"
              onClick={submit}
              disabled={busy || filledCount === 0}
              className="mt-3 w-full rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {busy ? "Saving…" : isRectify ? "✓ Confirm correction" : "✓ Confirm & submit this DSR"}
            </button>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500">
            Press <strong>Preview</strong> to check exactly how your DSR will look (same layout as the
            Excel format) before you submit.
          </div>
        )}
      </div>
    </div>
  );
}
