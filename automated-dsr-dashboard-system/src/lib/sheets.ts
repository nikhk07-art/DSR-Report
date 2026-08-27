import { getDepartment, sheetHeadersFor, SHEET_FILE_NAME } from "@/lib/departments";
import { getSheetSecret, getSheetWebhookUrl } from "@/lib/settings";

export type SheetPayload = {
  fileName: string;
  tab: string;
  headers: string[];
  row: (string | number)[];
};

export function buildSheetPayload(entry: {
  department: string;
  employeeName: string;
  entryDate: string;
  status: string;
  remarks: string;
  answers: Record<string, string>;
  createdAt?: Date | string | null;
}): SheetPayload {
  const dept = getDepartment(entry.department);
  const headers = sheetHeadersFor(dept);
  const timestamp = entry.createdAt ? new Date(entry.createdAt).toISOString() : new Date().toISOString();
  const row: string[] = [
    timestamp,
    entry.entryDate,
    entry.employeeName,
    dept.name,
    entry.status,
    ...dept.fields.map((f) => entry.answers[f.key] ?? ""),
    entry.remarks ?? "",
  ];
  return { fileName: SHEET_FILE_NAME, tab: dept.sheetTab, headers, row };
}

/** Push a single entry to the Google Apps Script Web App (if configured). */
export async function pushEntryToSheet(entry: {
  department: string;
  employeeName: string;
  entryDate: string;
  status: string;
  remarks: string;
  answers: Record<string, string>;
  createdAt?: Date | string | null;
}): Promise<{ ok: boolean; error?: string }> {
  const url = await getSheetWebhookUrl();
  if (!url) return { ok: false, error: "Google Sheet webhook URL is not configured." };
  const payload = buildSheetPayload(entry);
  return await postToWebhook(url, { secret: await getSheetSecret(), ...payload });
}

/** Pull the human-readable message out of an Apps Script HTML error page. */
export function describeAppsScriptError(html: string): string {
  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

  const afterError = stripped.replace(/^Error\s+/i, "").trim();
  const match = afterError.match(
    /(Script function not found[^.]*|Exception[^.]*\.?|TypeError[^.]*\.?|ReferenceError[^.]*\.?|SyntaxError[^.]*\.?|Authorization[^.]*\.?)/i,
  );
  const detail = (match ? match[0] : afterError).trim().slice(0, 180);

  const wrongCode =
    /Script function not found/i.test(detail) ||
    /No HTML file named/i.test(detail) ||
    /HtmlService/i.test(detail);

  if (wrongCode) {
    return `Your Google Sheet is running DIFFERENT code — Google says: "${detail}". Fix: open the sheet → Extensions → Apps Script → select all of Code.gs and delete it → paste the DSR bridge code → Save → Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy.`;
  }
  if (/Authorization|permission|access|sign in/i.test(detail)) {
    return `Google blocked the request: "${detail}". Re-deploy the Web App with Execute as: Me and Who has access: Anyone.`;
  }
  if (detail) {
    return `Apps Script error: "${detail}". Re-paste the DSR bridge code into Code.gs and deploy a New version of the Web App.`;
  }
  return "Apps Script returned an error page. Re-paste the DSR bridge code into Code.gs, then Deploy → Manage deployments → Edit → New version → Deploy (Execute as: Me, Access: Anyone).";
}

type WebhookBody = Record<string, unknown>;

/** Apps Script web apps answer with a 302 to googleusercontent — fetch follows it. */
export async function postToWebhook(
  url: string,
  body: WebhookBody,
): Promise<{ ok: boolean; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
      redirect: "follow",
      signal: controller.signal,
      cache: "no-store",
    });
    const text = (await res.text()).trim();
    if (!res.ok) return { ok: false, error: `Webhook responded ${res.status}` };

    if (text.startsWith("<") || text.toLowerCase().includes("<title>error</title>")) {
      return { ok: false, error: describeAppsScriptError(text) };
    }

    let parsed: { ok?: boolean; error?: string } | null = null;
    try {
      parsed = JSON.parse(text) as { ok?: boolean; error?: string };
    } catch {
      return { ok: false, error: `Unexpected webhook response: ${text.slice(0, 160)}` };
    }
    if (!parsed?.ok) {
      return { ok: false, error: parsed?.error ?? "Apps Script reported a failure." };
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Webhook request failed",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function isSheetConfigured(): Promise<boolean> {
  return Boolean(await getSheetWebhookUrl());
}

export function maskWebhookUrl(url: string): string {
  const match = url.match(/\/macros\/s\/([^/]+)\//);
  if (!match) return "configured";
  const id = match[1];
  return `…/macros/s/${id.slice(0, 6)}••••${id.slice(-4)}/exec`;
}

export function toCsv(headers: string[], rows: (string | number)[][]): string {
  const escape = (value: string | number) => {
    const text = String(value ?? "").replace(/"/g, '""');
    return `"${text}"`;
  };
  return [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
}
