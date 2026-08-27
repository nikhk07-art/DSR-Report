import { redirect } from "next/navigation";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { getCurrentUser } from "@/lib/session";
import { listEntriesForEmployee } from "@/lib/store";
import { getDepartment } from "@/lib/departments";
import { formatDisplayDate, todayIso } from "@/lib/dates";
import LiveRefresh from "@/components/LiveRefresh";
import MyEntriesTable from "./MyEntriesTable";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let rows;
  try {
    rows = await listEntriesForEmployee(user.id);
  } catch {
    redirect("/setup");
  }

  const dept = getDepartment(user.department);
  const today = todayIso();
  const byDate = new Map(rows.map((r) => [r.entryDate, r]));
  const submittedToday = byDate.has(today);
  const onTime = rows.filter((r) => r.status === "On time").length;
  const thisMonth = rows.filter((r) => r.entryDate.slice(0, 7) === today.slice(0, 7)).length;

  // current consecutive-day streak (ignoring Sundays)
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - i);
    const iso = d.toISOString().slice(0, 10);
    if (d.getUTCDay() === 0) continue;
    if (byDate.has(iso)) streak++;
    else if (iso !== today) break;
  }

  const entries = rows.map((r) => ({
    id: r.id,
    entryDate: r.entryDate,
    status: r.status,
    remarks: r.remarks,
    answers: r.answers ?? {},
    sheetSynced: r.sheetSynced,
    updatedAt: r.updatedAt,
  }));

  return (
    <AppShell
      user={{
        name: user.name,
        department: user.department,
        designation: user.designation,
        role: user.role,
      }}
    >
      {/* Hero */}
      <section
        className={`relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-br ${dept.gradient} p-6 text-white shadow-xl sm:p-8`}
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-black/10 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              {dept.icon} {dept.name} team
            </span>
            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              Welcome back, {user.name.split(" ")[0]} 👋
            </h1>
            <p className="mt-1 max-w-xl text-sm text-white/85">
              This is your private dashboard — only your own DSR records are visible here. Today is{" "}
              {formatDisplayDate(today)}.
            </p>
          </div>
          <Link
            href="/dsr"
            className="rounded-2xl bg-white px-5 py-3.5 text-center text-sm font-black text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            {submittedToday ? "✎ Update today's DSR" : "＋ Fill today's DSR"}
          </Link>
        </div>

      </section>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          icon={submittedToday ? "✅" : "⏰"}
          label="Today's DSR"
          value={submittedToday ? "Submitted" : "Pending"}
          tone={submittedToday ? "good" : "warn"}
        />
        <Stat icon="📚" label="Total DSRs" value={String(rows.length)} />
        <Stat icon="🗓️" label="This month" value={String(thisMonth)} />
        <Stat icon="🔥" label="Current streak" value={`${streak} day${streak === 1 ? "" : "s"}`} tone="good" />
      </div>

      <div className="mb-4 flex items-center gap-2">
        <h2 className="text-lg font-black tracking-tight">My DSR records</h2>
        <LiveRefresh />
        <span className="rounded-full bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
          {rows.length}
        </span>
        <span className="ml-auto hidden text-xs text-slate-500 sm:block">
          On-time submissions: <strong>{onTime}</strong>
        </span>
      </div>

      <MyEntriesTable
        entries={entries}
        employeeName={user.name}
        department={user.department}
        departmentName={dept.name}
      />
    </AppShell>
  );
}

function Stat({
  icon,
  label,
  value,
  tone = "plain",
}: {
  icon: string;
  label: string;
  value: string;
  tone?: "plain" | "good" | "warn";
}) {
  const toneClass =
    tone === "good" ? "text-emerald-600" : tone === "warn" ? "text-amber-600" : "text-slate-900";
  return (
    <div className="card-hover rounded-2xl border border-white/70 bg-white/85 p-4 shadow-sm backdrop-blur">
      <div className="flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-base">{icon}</span>
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      </div>
      <p className={`mt-2 text-2xl font-black ${toneClass}`}>{value}</p>
    </div>
  );
}
