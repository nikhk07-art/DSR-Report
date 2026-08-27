"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function VaultTools({ usingDefaultPassword }: { usingDefaultPassword: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    if (next !== confirm) {
      setMsg({ ok: false, text: "New passwords do not match." });
      return;
    }
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/admin/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "change", password: current, newPassword: next }),
    });
    const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
    setBusy(false);
    setMsg({ ok: Boolean(data.ok), text: data.message ?? data.error ?? "Failed." });
    if (data.ok) {
      setCurrent("");
      setNext("");
      setConfirm("");
      setOpen(false);
      router.refresh();
    }
  }

  async function lockNow() {
    await fetch("/api/admin/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "lock" }),
    });
    router.refresh();
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-lg">🔐</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black">Vault unlocked</p>
          <p className="text-xs text-slate-500">
            Access expires automatically in 2 hours.
            {usingDefaultPassword && " You are still on the default password — please change it."}
          </p>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white"
        >
          🔑 Change vault password
        </button>
        <button
          onClick={lockNow}
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700"
        >
          🔒 Lock now
        </button>
      </div>

      {usingDefaultPassword && !open && (
        <p className="mt-3 rounded-xl bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          Default password in use. Set your own password to keep this area private.
        </p>
      )}

      {open && (
        <form onSubmit={changePassword} className="mt-3 grid gap-2 sm:grid-cols-3">
          <input
            type="password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            placeholder="Current password"
            required
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
          <input
            type="password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            placeholder="New password (min 8 chars)"
            required
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat new password"
            required
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 sm:col-span-3"
          >
            {busy ? "Saving…" : "Save new vault password"}
          </button>
        </form>
      )}

      {msg && (
        <p
          className={`mt-3 rounded-xl px-4 py-2.5 text-sm font-semibold ${
            msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
          }`}
        >
          {msg.text}
        </p>
      )}
    </div>
  );
}
