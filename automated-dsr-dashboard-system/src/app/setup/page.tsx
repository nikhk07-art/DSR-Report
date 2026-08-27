import { sql } from "drizzle-orm";
import { db } from "@/db";
import { isDbEnabled } from "@/lib/mode";
import { getSheetWebhookUrl } from "@/lib/settings";
import { fetchMasterRows } from "@/lib/sheet-read";

export const dynamic = "force-dynamic";

type Check = { ok: boolean; label: string; detail: string };

async function runChecks(): Promise<Check[]> {
  const checks: Check[] = [];

  if (!isDbEnabled()) {
    // Google Sheet mode — no database needed at all.
    const webhook = await getSheetWebhookUrl();
    checks.push({
      ok: true,
      label: "Storage mode",
      detail: "Google Sheet mode — no database required. The sheet stores every DSR.",
    });
    checks.push({
      ok: Boolean(webhook),
      label: "Apps Script Web App URL",
      detail: webhook
        ? "Configured."
        : "Missing. Add GOOGLE_SHEETS_WEBHOOK_URL or set it from the Google Sheet page.",
    });

    if (webhook) {
      const read = await fetchMasterRows();
      checks.push({
        ok: read.ok,
        label: "Sheet read access (dashboards)",
        detail: read.ok
          ? `Working — ${read.rows.length} rows readable from All_DSR_Master.`
          : read.error,
      });
    }

    checks.push({
      ok: Boolean(process.env.SESSION_SECRET),
      label: "SESSION_SECRET",
      detail: process.env.SESSION_SECRET
        ? "Set — login cookies are signed with your own secret."
        : "Not set. Works, but add a random value so logins survive redeploys.",
    });

    return checks;
  }

  const url = process.env.DATABASE_URL;
  checks.push({
    ok: true,
    label: "Storage mode",
    detail: `Database mode (host: ${safeHost(url ?? "")}).`,
  });

  try {
    await db.execute(sql`select 1`);
    checks.push({ ok: true, label: "Database connection", detail: "Connected successfully." });
  } catch (error) {
    checks.push({
      ok: false,
      label: "Database connection",
      detail: error instanceof Error ? error.message : "Could not connect.",
    });
    return checks;
  }

  try {
    const res = await db.execute(sql`select count(*)::int as c from employees`);
    const rows = res.rows as Array<{ c: number }>;
    checks.push({
      ok: true,
      label: "Tables",
      detail: `Ready — ${rows[0]?.c ?? 0} employee accounts found.`,
    });
  } catch {
    checks.push({
      ok: false,
      label: "Tables",
      detail: "Not created yet — they are created automatically when you open the login page.",
    });
  }

  checks.push({
    ok: Boolean(process.env.SESSION_SECRET),
    label: "SESSION_SECRET",
    detail: process.env.SESSION_SECRET
      ? "Set — login cookies are signed with your own secret."
      : "Not set. Works, but add a random value so logins survive redeploys.",
  });

  return checks;
}

function safeHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "unknown";
  }
}

export default async function SetupPage() {
  const checks = await runChecks();
  const allOk = checks.every((c) => c.ok);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-2xl space-y-5">
        <header className="text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-900 text-2xl">
            🧩
          </div>
          <h1 className="mt-4 text-2xl font-black tracking-tight">DSR Portal — Setup check</h1>
          <p className="mt-1 text-sm text-slate-600">
            This page tells you exactly what is missing on this deployment.
          </p>
        </header>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {checks.map((c) => (
            <div key={c.label} className="flex gap-3 border-b border-slate-100 p-4 last:border-0">
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold text-white ${
                  c.ok ? "bg-emerald-600" : "bg-red-500"
                }`}
              >
                {c.ok ? "✓" : "!"}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">{c.label}</p>
                <p className="break-words text-xs text-slate-600">{c.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {allOk ? (
          <a
            href="/login"
            className="block rounded-2xl bg-emerald-600 px-5 py-4 text-center text-base font-black text-white shadow-lg"
          >
            ✓ Everything is ready — go to the login page
          </a>
        ) : (
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="text-base font-black text-amber-900">How to fix it</h2>
            <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm text-amber-950">
              <li>
                Open your Google Sheet → <strong>Extensions → Apps Script</strong>, paste the latest
                bridge code from the portal&apos;s Google Sheet page, and press Save.
              </li>
              <li>
                <strong>Deploy → Manage deployments → Edit (pencil) → New version → Deploy</strong>,
                with <em>Execute as: Me</em> and <em>Who has access: Anyone</em>.
              </li>
              <li>
                In Netlify add <code className="rounded bg-white px-1">SESSION_SECRET</code> (any long
                random text) under Site configuration → Environment variables.
              </li>
              <li>
                Optional: add <code className="rounded bg-white px-1">DATABASE_URL</code> from
                neon.tech to switch to full database mode.
              </li>
              <li>Redeploy, then reload this page — every row should turn green.</li>
            </ol>
          </div>
        )}

        <a
          href="/download"
          className="block rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-center text-sm font-bold text-slate-800"
        >
          📦 Download project files &amp; deployment guide
        </a>

        <p className="text-center text-xs text-slate-400">
          Health endpoint: <code>/api/health</code>
        </p>
      </div>
    </div>
  );
}
