"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { getDepartment } from "@/lib/departments";

type Props = {
  user: { name: string; department: string; designation: string; role: string };
  children: ReactNode;
};

const navBase = [
  { href: "/dsr", label: "Fill DSR", icon: "📝" },
  { href: "/dashboard", label: "My Dashboard", icon: "📈" },
];

export default function AppShell({ user, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const dept = getDepartment(user.department);

  const nav =
    user.role === "admin"
      ? [
          ...navBase,
          { href: "/admin", label: "Admin Dashboard", icon: "🛡️" },
          { href: "/google-sheet", label: "Google Sheet", icon: "🔒" },
        ]
      : navBase;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  const avatar = user.name
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_500px_at_10%_-10%,#e0e7ff,transparent),radial-gradient(900px_400px_at_100%_0%,#fee2e2,transparent)] bg-slate-100">
      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/80 shadow-sm backdrop-blur-xl">
        <div className={`h-1 w-full bg-gradient-to-r ${dept.gradient}`} />
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-xs font-black text-white shadow-lg">
              DSR
            </span>
            <span className="hidden text-sm font-bold leading-tight sm:block">
              Daily Status Report
              <span className="block text-[11px] font-medium text-slate-500">
                Daily 6:00 PM – 6:30 PM
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full bg-slate-100/80 p-1 md:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  pathname === item.href
                    ? "bg-slate-900 text-white shadow"
                    : "text-slate-600 hover:bg-white hover:text-slate-900"
                }`}
              >
                <span className="mr-1">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold leading-tight">{user.name}</p>
              <p className="text-[11px] text-slate-500">
                {dept.icon} {user.designation}
                {user.role === "admin" ? " · Admin" : ""}
              </p>
            </div>
            <span
              className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${dept.gradient} text-xs font-black text-white shadow`}
            >
              {avatar}
            </span>
            <button
              onClick={logout}
              className="hidden rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-900 hover:text-white sm:block"
            >
              Logout
            </button>
            <button
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold md:hidden"
            >
              ☰
            </button>
          </div>
        </div>

        {open && (
          <nav className="grid gap-1 border-t border-slate-200 bg-white px-4 py-2 md:hidden">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold ${
                  pathname === item.href ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="mr-2">{item.icon}</span>
                {item.label}
              </Link>
            ))}
            <button
              onClick={logout}
              className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              ⎋ Logout
            </button>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 animate-rise">{children}</main>

      <footer className="mx-auto max-w-7xl px-4 pb-10 pt-2 text-center text-xs text-slate-400">
        DSR Portal · mobile, tablet & laptop friendly · data mirrored to Google Sheet
      </footer>
    </div>
  );
}
