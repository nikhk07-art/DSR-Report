import { DEPARTMENT_LIST, getDepartment } from "@/lib/departments";
import { getSheetSecret, getSheetWebhookUrl } from "@/lib/settings";
import { describeAppsScriptError } from "@/lib/sheets";

export type MasterRow = {
  timestamp?: string;
  date: string;
  name: string;
  department: string;
  status: string;
  question: string;
  answer: string;
};

export type SheetEntry = {
  employeeName: string;
  department: string;
  entryDate: string;
  status: string;
  remarks: string;
  answers: Record<string, string>;
  updatedAt: string;
};

/** Question label (as written in the sheet) -> field key, per department name. */
function labelMaps() {
  const map = new Map<string, Map<string, string>>();
  for (const dept of DEPARTMENT_LIST) {
    const inner = new Map<string, string>();
    for (const field of dept.fields) {
      inner.set(field.label.replace(/^\d+\.\s*/, "").trim().toLowerCase(), field.key);
    }
    map.set(dept.name.toLowerCase(), inner);
  }
  return map;
}

/** Pull every row of All_DSR_Master from the Apps Script Web App. */
export async function fetchMasterRows(): Promise<
  { ok: true; rows: MasterRow[] } | { ok: false; error: string }
> {
  const base = await getSheetWebhookUrl();
  if (!base) return { ok: false, error: "Google Sheet webhook URL is not configured." };

  const secret = await getSheetSecret();
  const url = `${base}?action=export${secret ? `&secret=${encodeURIComponent(secret)}` : ""}`;

  try {
    const res = await fetch(url, { redirect: "follow", cache: "no-store" });
    const text = (await res.text()).trim();
    if (text.startsWith("<")) {
      return { ok: false, error: describeAppsScriptError(text) };
    }
    const parsed = JSON.parse(text) as { ok?: boolean; rows?: MasterRow[]; error?: string };
    if (!parsed?.ok) return { ok: false, error: parsed?.error ?? "Sheet export failed." };
    return { ok: true, rows: parsed.rows ?? [] };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Could not reach the Google Sheet.",
    };
  }
}

/** Collapse the long-format master rows into one entry per person per date. */
export function groupMasterRows(
  rows: MasterRow[],
  departmentOf: (name: string) => string | undefined,
): SheetEntry[] {
  const maps = labelMaps();
  const grouped = new Map<string, SheetEntry>();

  for (const row of rows) {
    const name = (row.name ?? "").trim();
    const date = (row.date ?? "").slice(0, 10);
    if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    if (name.toUpperCase().includes("CONNECTION TEST")) continue;

    const deptKey = departmentOf(name);
    if (!deptKey) continue;

    const key = `${name.toLowerCase()}|${date}`;
    const entry =
      grouped.get(key) ??
      ({
        employeeName: name,
        department: deptKey,
        entryDate: date,
        status: row.status || "Submitted",
        remarks: "",
        answers: {},
        updatedAt: row.timestamp ?? new Date().toISOString(),
      } satisfies SheetEntry);

    const deptName = (row.department || getDepartment(deptKey).name).toLowerCase();
    const question = (row.question ?? "").trim().toLowerCase();
    const answer = (row.answer ?? "").trim();

    if (question === "remarks") {
      if (answer) entry.remarks = answer;
    } else {
      const fieldKey = maps.get(deptName)?.get(question);
      if (fieldKey && answer) entry.answers[fieldKey] = answer;
    }

    if (row.timestamp && row.timestamp > entry.updatedAt) entry.updatedAt = row.timestamp;
    grouped.set(key, entry);
  }

  return [...grouped.values()].sort((a, b) => b.entryDate.localeCompare(a.entryDate));
}
