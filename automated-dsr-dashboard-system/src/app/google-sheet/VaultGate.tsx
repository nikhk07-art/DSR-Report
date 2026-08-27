"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function VaultGate() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unlock", password }),
    });
    const data = (await res.json()) as { error?: string };
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Unlock failed.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md">
      <form
        onSubmit={unlock}
        className="animate-rise space-y-4 rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-lg"
      >
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-slate-900 text-3xl">
          🔐
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tight">Google Sheet Vault</h1>
          <p className="mt-1 text-sm text-slate-500">
            High-security area. Enter the vault password to view the sheet configuration, headers and
            sync controls.
          </p>
        </div>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Vault password"
          autoFocus
          required
          className="w-full rounded-xl border border-slate-300 px-4 py-3.5 text-base tracking-widest outline-none focus:border-slate-900 focus:ring-4 focus:ring-slate-900/10"
        />
        {error && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-slate-900 px-4 py-3.5 text-base font-black text-white transition hover:-translate-y-0.5 disabled:opacity-60"
        >
          {busy ? "Checking…" : "Unlock vault"}
        </button>
        <p className="text-xs text-slate-400">
          The unlock lasts 2 hours, is tied to your admin account, and never appears for employees.
        </p>
      </form>
    </div>
  );
}
