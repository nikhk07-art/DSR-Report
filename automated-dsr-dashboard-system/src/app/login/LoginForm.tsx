"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getDepartment } from "@/lib/departments";

type EmployeeOption = {
  slug: string;
  name: string;
  department: string;
  designation: string;
  role: string;
};

export default function LoginForm({ employees }: { employees: EmployeeOption[] }) {
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const pinRef = useRef<HTMLInputElement>(null);

  const selected = employees.find((e) => e.slug === slug) ?? null;
  const needsPin = selected?.role === "admin";
  const dept = selected ? getDepartment(selected.department) : null;

  useEffect(() => {
    if (needsPin) pinRef.current?.focus();
  }, [needsPin]);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    if (!selected) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: selected.slug, pin: needsPin ? pin : "" }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setBusy(false);
      setError(data.error ?? "Login failed");
      return;
    }
    router.replace("/dsr");
    router.refresh();
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-white">
      {/* soft pastel gradient wash */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#ffffff_0%,#f5f7ff_38%,#fdf3f8_72%,#ffffff_100%)]" />
        <div className="absolute -left-32 -top-32 h-[30rem] w-[30rem] rounded-full bg-indigo-300/35 blur-3xl animate-float" />
        <div
          className="absolute -right-28 top-10 h-[26rem] w-[26rem] rounded-full bg-rose-300/30 blur-3xl animate-float"
          style={{ animationDelay: "1.6s" }}
        />
        <div
          className="absolute -bottom-32 left-1/3 h-[28rem] w-[28rem] rounded-full bg-emerald-300/25 blur-3xl animate-float"
          style={{ animationDelay: "3.2s" }}
        />
        {/* subtle grid texture */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.035)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-2 lg:gap-16">
        {/* Left: brand story */}
        <section className="animate-rise hidden lg:block">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
            </span>
            Daily 6:00 PM – 6:30 PM
          </span>

          <h1 className="mt-6 text-5xl font-black leading-[1.05] tracking-tight text-slate-900">
            Daily Status
            <span className="block bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-rose-500 bg-clip-text text-transparent">
              Report Portal
            </span>
          </h1>
        </section>

        {/* Right: login card */}
        <section className="mx-auto w-full max-w-md">
          <div className="mb-6 text-center lg:hidden">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-base font-black text-white shadow-lg shadow-indigo-500/25">
              DSR
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Daily Status Report Portal
            </h1>
            <p className="mt-1 text-sm text-slate-500">Daily — strictly between 6:00 PM and 6:30 PM</p>
          </div>

          <div className="animate-rise rounded-[1.75rem] bg-gradient-to-br from-indigo-500/30 via-fuchsia-400/25 to-rose-400/30 p-[1.5px] shadow-[0_28px_70px_-30px_rgba(79,70,229,0.55)]">
            <form onSubmit={signIn} className="space-y-5 rounded-[1.7rem] bg-white/95 p-7 backdrop-blur">
              <div className="hidden items-center gap-3 lg:flex">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-sm font-black text-white shadow-lg shadow-indigo-500/25">
                  DSR
                </span>
                <div>
                  <p className="text-lg font-black leading-tight text-slate-900">Sign in</p>
                  <p className="text-xs text-slate-500">Select your name to open your form</p>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-bold text-slate-800">Your name</label>
                <select
                  value={slug}
                  onChange={(e) => {
                    setSlug(e.target.value);
                    setPin("");
                    setError("");
                  }}
                  required
                  className="w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50/80 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23475569%22 stroke-width=%222%22><path d=%22M6 9l6 6 6-6%22/></svg>')] bg-[length:20px] bg-[right_1rem_center] bg-no-repeat px-4 py-3.5 pr-12 text-base font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/12"
                >
                  <option value="">— Choose your name —</option>
                  {employees.map((emp) => (
                    <option key={emp.slug} value={emp.slug}>
                      {emp.name} ({emp.designation})
                    </option>
                  ))}
                </select>
              </div>

              {selected && dept && (
                <div
                  className={`animate-rise flex items-center gap-3 rounded-2xl bg-gradient-to-r ${dept.gradient} px-4 py-3.5 text-white shadow-lg`}
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/20 text-lg">
                    {dept.icon}
                  </span>
                  <p className="text-sm font-bold">
                    {dept.name} DSR form
                    <span className="block text-xs font-normal text-white/85">
                      Only your own dashboard data will be shown.
                    </span>
                  </p>
                </div>
              )}

              {needsPin && (
                <div className="animate-rise">
                  <label className="mb-1.5 block text-sm font-bold text-slate-800">
                    🔒 Admin PIN
                  </label>
                  <input
                    ref={pinRef}
                    type="password"
                    inputMode="numeric"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Enter admin PIN"
                    required
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 text-base tracking-[0.4em] outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/12"
                  />
                </div>
              )}

              {error && (
                <p className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy || !selected}
                className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-4 text-base font-black text-white shadow-lg shadow-indigo-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/40 disabled:translate-y-0 disabled:from-slate-300 disabled:via-slate-300 disabled:to-slate-300 disabled:shadow-none"
              >
                <span className="relative z-10">
                  {busy ? "Opening your DSR form…" : "Sign in →"}
                </span>
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              </button>
            </form>
          </div>

          <p className="mt-5 text-center text-xs text-slate-400">
            Works on mobile, tablet and laptop · data mirrored to Google Sheets
          </p>
        </section>
      </div>
    </div>
  );
}
