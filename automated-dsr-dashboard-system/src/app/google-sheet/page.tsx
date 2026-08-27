import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getCurrentUser } from "@/lib/session";
import {
  DEPARTMENT_LIST,
  MASTER_SHEET_HEADERS,
  MASTER_TAB,
  SHEET_FILE_NAME,
  sheetHeadersFor,
} from "@/lib/departments";
import { maskWebhookUrl } from "@/lib/sheets";
import { getSheetWebhookUrl } from "@/lib/settings";
import { isDbEnabled } from "@/lib/mode";
import { countUnsynced } from "@/lib/unsynced";
import { hasVaultAccess, isDefaultVaultPassword } from "@/lib/vault";
import VaultGate from "./VaultGate";
import VaultTools from "./VaultTools";
import { APPS_SCRIPT_CODE } from "./appsScript";
import CopyBlock from "./CopyBlock";
import SyncPanel from "./SyncPanel";

export const dynamic = "force-dynamic";

export default async function GoogleSheetPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // Locked area: Google Sheet configuration is visible to admins only.
  if (user.role !== "admin") redirect("/dashboard");

  const unlocked = await hasVaultAccess(user.id);
  if (!unlocked) {
    return (
      <AppShell
        user={{
          name: user.name,
          department: user.department,
          designation: user.designation,
          role: user.role,
        }}
      >
        <VaultGate />
      </AppShell>
    );
  }

  const usingDefaultPassword = await isDefaultVaultPassword();
  const webhookUrl = await getSheetWebhookUrl();
  const connected = Boolean(webhookUrl);
  const maskedUrl = connected ? maskWebhookUrl(webhookUrl) : "";
  const pendingCount = isDbEnabled() ? await countUnsynced() : 0;

  return (
    <AppShell
      user={{
        name: user.name,
        department: user.department,
        designation: user.designation,
        role: user.role,
      }}
    >
      <div className="space-y-5">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
            🔒 Locked · Admin only
          </span>
          <h1 className="mt-3 text-2xl font-black tracking-tight">Google Sheet Setup</h1>
          <p className="text-sm text-slate-500">
            Exact file name, tab names and column headers to create in Google Sheets, plus the script
            that saves every submitted DSR into the sheet automatically.
          </p>
        </div>

        {!isDbEnabled() && (
          <div className="rounded-3xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950">
            <strong>Google Sheet mode is active.</strong> No database is configured, so this sheet is
            the live storage for every DSR. Keep the Apps Script deployment up to date — dashboards
            read their data through it.
          </div>
        )}

        <VaultTools usingDefaultPassword={usingDefaultPassword} />

        <SyncPanel
          connected={connected}
          maskedUrl={maskedUrl}
          pendingCount={pendingCount}
          currentUrl={webhookUrl}
        />

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold">1. Google Sheet file name</h2>
          <p className="mt-1 text-sm text-slate-600">Create one spreadsheet named exactly:</p>
          <code className="mt-2 inline-block rounded-lg bg-slate-900 px-3 py-2 font-mono text-sm text-white">
            {SHEET_FILE_NAME}
          </code>
          <p className="mt-3 text-sm text-slate-600">
            Inside that file create these tabs (sheet names):{" "}
            <strong>
              {DEPARTMENT_LIST.map((d) => d.sheetTab).join(", ")}, {MASTER_TAB}
            </strong>
            . The Apps Script below creates any missing tab and header row automatically.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold">2. Column headers for each tab</h2>
          {DEPARTMENT_LIST.map((dept) => {
            const headers = sheetHeadersFor(dept);
            return (
              <div key={dept.key} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className={`${dept.accent} flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-white`}>
                  <h3 className="font-bold">
                    Tab: {dept.sheetTab} <span className="font-normal opacity-80">({dept.name} DSR)</span>
                  </h3>
                  <a
                    href={`/api/sheet-template?department=${dept.key}`}
                    className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold"
                  >
                    ⬇ Download header CSV
                  </a>
                </div>
                <div className="p-4">
                  <ol className="grid gap-1 text-sm sm:grid-cols-2">
                    {headers.map((h, i) => (
                      <li key={h} className="flex gap-2">
                        <span className="w-6 shrink-0 text-right font-mono text-xs text-slate-400">
                          {columnLetter(i)}
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ol>
                  <CopyBlock label="Copy header row (paste in A1)" text={headers.join("\t")} />
                </div>
              </div>
            );
          })}

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 px-4 py-3 text-white">
              <h3 className="font-bold">
                Tab: {MASTER_TAB} <span className="font-normal opacity-80">(all departments together)</span>
              </h3>
              <a
                href="/api/sheet-template?department=master"
                className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold"
              >
                ⬇ Download header CSV
              </a>
            </div>
            <div className="p-4">
              <ol className="grid gap-1 text-sm sm:grid-cols-2">
                {MASTER_SHEET_HEADERS.map((h, i) => (
                  <li key={h} className="flex gap-2">
                    <span className="w-6 shrink-0 text-right font-mono text-xs text-slate-400">
                      {columnLetter(i)}
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ol>
              <CopyBlock label="Copy header row (paste in A1)" text={MASTER_SHEET_HEADERS.join("\t")} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold">3. Apps Script (this powers everything)</h2>
          <div className="mt-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
            <strong>Most common mistake:</strong> leaving other code in <code>Code.gs</code>. The file
            must contain <em>only</em> the script below — otherwise Google returns an error page and
            neither saving nor the dashboards will work.
          </div>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-600">
            <li>Open your sheet → <strong>Extensions → Apps Script</strong>.</li>
            <li>
              In <code>Code.gs</code> press <strong>Ctrl+A</strong> then <strong>Delete</strong> — the
              file must be completely empty.
            </li>
            <li>Paste the script below and press <strong>Save</strong> 💾.</li>
            <li>
              <strong>Deploy → Manage deployments → Edit ✏️ → Version: New version → Deploy.</strong>
              <span className="block text-xs">
                (First time only: Deploy → New deployment → Web app.) Keep{" "}
                <em>Execute as: Me</em> and <em>Who has access: Anyone</em>.
              </span>
            </li>
            <li>
              Open the <code>/exec</code> URL in a browser — it must show{" "}
              <code>{`{"ok":true,"message":"DSR bridge is live"}`}</code>. If you see an error page,
              step 2 was not done.
            </li>
            <li>Come back here and press <strong>⚡ Test connection</strong>.</li>
          </ol>
          <CopyBlock label="Copy Apps Script code" text={APPS_SCRIPT_CODE} preview />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold">4. Not using the script? Export CSV instead</h2>
          <p className="mt-1 text-sm text-slate-600">
            Any admin can download all DSR data in exactly this header order from the Admin Dashboard
            (⬇ Export CSV) and paste / import it into the Google Sheet. Employees can export only their
            own data from My Dashboard.
          </p>
        </section>
      </div>
    </AppShell>
  );
}

function columnLetter(index: number): string {
  let n = index;
  let out = "";
  while (n >= 0) {
    out = String.fromCharCode((n % 26) + 65) + out;
    n = Math.floor(n / 26) - 1;
  }
  return out;
}
