"use client";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  const isDbIssue = /DATABASE_URL|ECONNREFUSED|connect|relation .* does not exist/i.test(
    error.message,
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-100 text-2xl">
          ⚠️
        </div>
        <h1 className="mt-4 text-xl font-black tracking-tight">
          {isDbIssue ? "Database not reachable" : "Something went wrong"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {isDbIssue
            ? "The portal could not reach its database."
            : "This is usually caused by a missing database configuration on the server."}
        </p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <a
            href="/setup"
            className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5"
          >
            🧩 Run setup check
          </a>
          <button
            onClick={reset}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
