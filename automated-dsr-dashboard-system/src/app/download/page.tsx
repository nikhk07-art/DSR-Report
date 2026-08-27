export const dynamic = "force-dynamic";

export default function DownloadPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-2xl space-y-5">
        <header className="text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-900 text-2xl">
            📦
          </div>
          <h1 className="mt-4 text-2xl font-black tracking-tight">Download &amp; Deploy</h1>
          <p className="mt-1 text-sm text-slate-600">
            Updated project files plus the correct way to publish them on Netlify.
          </p>
        </header>

        <a
          href="/dsr-portal-source.zip"
          download
          className="block rounded-3xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-6 py-5 text-center text-base font-black text-white shadow-lg transition hover:-translate-y-0.5"
        >
          ⬇ Download dsr-portal-source.zip
        </a>

        <div className="rounded-3xl border border-red-200 bg-red-50 p-5">
          <h2 className="text-base font-black text-red-900">
            ⚠️ Why your zip upload kept failing
          </h2>
          <p className="mt-2 text-sm text-red-950">
            Netlify&apos;s drag-and-drop box only publishes <strong>already-built static files</strong>
            — it never runs <code>npm install</code> or <code>npm run build</code>. A Next.js project
            uploaded that way can never work, no matter how the code is fixed. Use one of the two
            supported methods below instead.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-black">Method A — GitHub (recommended)</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li>Unzip the download.</li>
            <li>
              Create a repository on github.com, then upload the unzipped files with
              <strong> Add file → Upload files</strong> (drag the whole folder contents in).
            </li>
            <li>
              In Netlify: <strong>Add new site → Import an existing project → GitHub</strong> and pick
              that repository.
            </li>
            <li>
              Leave the build settings as detected — <code>netlify.toml</code> already sets them.
            </li>
            <li>Deploy. Netlify installs, builds and hosts everything automatically.</li>
          </ol>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-black">Method B — Netlify CLI (no GitHub)</h2>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
{`# run these inside the unzipped folder
npm install -g netlify-cli
npm install
netlify login
netlify init      # create a new site
netlify deploy --build --prod`}
          </pre>
        </div>

        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5">
          <h2 className="text-base font-black text-emerald-900">
            ✅ No database needed any more
          </h2>
          <p className="mt-2 text-sm text-emerald-950">
            This version runs in <strong>Google Sheet mode</strong> when no database is configured —
            your sheet becomes the storage. Only one environment variable is worth adding in Netlify:
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border border-emerald-200 bg-white">
            <div className="flex justify-between gap-3 border-b border-emerald-100 px-4 py-2.5 text-xs">
              <code className="font-bold">SESSION_SECRET</code>
              <span className="text-slate-500">any long random text</span>
            </div>
            <div className="flex justify-between gap-3 px-4 py-2.5 text-xs">
              <code className="font-bold">DATABASE_URL</code>
              <span className="text-slate-500">optional — only for database mode</span>
            </div>
          </div>
          <p className="mt-3 text-sm text-emerald-950">
            After deploying, open <code>/setup</code> on your site to confirm everything is green.
          </p>
        </div>

        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-base font-black text-amber-900">
            One required step in your Google Sheet
          </h2>
          <p className="mt-2 text-sm text-amber-950">
            Dashboards read data back through the Apps Script. Open your sheet →{" "}
            <strong>Extensions → Apps Script</strong>, paste the latest bridge code from the portal&apos;s
            locked Google Sheet page, Save, then{" "}
            <strong>Deploy → Manage deployments → Edit ✏️ → New version → Deploy</strong>. Keep{" "}
            <em>Execute as: Me</em> and <em>Who has access: Anyone</em>.
          </p>
        </div>

        <p className="text-center text-xs text-slate-400">
          Diagnostics: <code>/setup</code> · Health: <code>/api/health</code>
        </p>
      </div>
    </div>
  );
}
