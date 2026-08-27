"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SyncPanel({
  connected,
  maskedUrl,
  pendingCount,
  currentUrl,
}: {
  connected: boolean;
  maskedUrl: string;
  pendingCount: number;
  currentUrl: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [url, setUrl] = useState(currentUrl);

  async function saveUrl() {
    setBusy("save");
    setResult(null);
    const res = await fetch("/api/admin/sheet-config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
    setBusy("");
    setResult({ ok: Boolean(data.ok), text: data.message ?? data.error ?? "Failed." });
    if (data.ok) setShowEdit(false);
  }

  async function restore() {
    setBusy("restore");
    setResult(null);
    const res = await fetch("/api/admin/sheet-restore", { method: "POST" });
    const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
    setBusy("");
    setResult({ ok: Boolean(data.ok), text: data.message ?? data.error ?? "Restore failed." });
    if (data.ok) router.refresh();
  }

  async function run(mode: "test" | "resync") {
    setBusy(mode);
    setResult(null);
    const res = await fetch("/api/admin/sheet-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode }),
    });
    const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
    setBusy("");
    setResult({
      ok: Boolean(data.ok),
      text: data.message ?? data.error ?? (res.ok ? "Done." : "Request failed."),
    });
  }

  return (
    <div
      className={`rounded-3xl border p-5 shadow-sm ${
        connected ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`grid h-11 w-11 place-items-center rounded-2xl text-lg text-white ${
            connected ? "bg-emerald-600" : "bg-amber-500"
          }`}
        >
          {connected ? "✓" : "!"}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-black ${connected ? "text-emerald-900" : "text-amber-900"}`}>
            {connected ? "Google Sheet sync is CONNECTED" : "Google Sheet sync is not connected"}
          </p>
          <p className="truncate text-xs text-slate-600">
            {connected
              ? `Web App endpoint: ${maskedUrl}`
              : "Set GOOGLE_SHEETS_WEBHOOK_URL to switch on live sync."}
          </p>
        </div>
        {connected && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => run("test")}
              disabled={Boolean(busy)}
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {busy === "test" ? "Testing…" : "⚡ Test connection"}
            </button>
            <button
              onClick={restore}
              disabled={Boolean(busy)}
              className="rounded-xl border border-emerald-700 bg-white px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {busy === "restore" ? "Restoring…" : "⬇ Restore data from Sheet"}
            </button>
            <button
              onClick={() => setShowEdit((v) => !v)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:-translate-y-0.5"
            >
              ⚙ Change URL
            </button>
            <button
              onClick={() => run("resync")}
              disabled={Boolean(busy)}
              className="rounded-xl border border-slate-900 bg-white px-4 py-2.5 text-xs font-bold text-slate-900 transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {busy === "resync" ? "Syncing…" : `↻ Re-sync pending (${pendingCount})`}
            </button>
          </div>
        )}
      </div>

      {showEdit && (
        <div className="mt-3 rounded-2xl bg-white p-3">
          <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Apps Script Web App URL (must end with /exec)
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/…/exec"
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-900"
            />
            <button
              onClick={saveUrl}
              disabled={Boolean(busy)}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {busy === "save" ? "Saving…" : "Save"}
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Saved in the portal database, so it survives restarts. Employees can never see this page.
          </p>
        </div>
      )}

      {result && (
        <p
          className={`mt-3 rounded-xl px-4 py-3 text-sm font-semibold ${
            result.ok ? "bg-white text-emerald-800" : "bg-white text-red-700"
          }`}
        >
          {result.ok ? "✓ " : "✕ "}
          {result.text}
        </p>
      )}
    </div>
  );
}
