"use client";

import { useState } from "react";

export default function CopyBlock({
  label,
  text,
  preview = false,
}: {
  label: string;
  text: string;
  preview?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-3">
      <button
        onClick={copy}
        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50"
      >
        {copied ? "✓ Copied" : `📋 ${label}`}
      </button>
      {preview && (
        <pre className="mt-3 max-h-80 overflow-auto rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
          {text}
        </pre>
      )}
    </div>
  );
}
