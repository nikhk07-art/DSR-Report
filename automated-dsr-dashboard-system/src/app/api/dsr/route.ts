import { getDepartment } from "@/lib/departments";
import { submissionStatus, todayIso } from "@/lib/dates";
import { getCurrentUser } from "@/lib/session";
import { pushEntryToSheet } from "@/lib/sheets";
import { invalidateSheetCache, listEntriesForEmployee, markEntrySynced, saveEntry } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });
  const entries = await listEntriesForEmployee(user.id);
  return Response.json({ entries });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });

  const body = (await request.json()) as {
    entryDate?: string;
    answers?: Record<string, string>;
    remarks?: string;
  };

  const entryDate = body.entryDate ?? todayIso();
  const dept = getDepartment(user.department);
  const answers: Record<string, string> = {};
  for (const field of dept.fields) {
    answers[field.key] = (body.answers?.[field.key] ?? "").toString().trim();
  }

  const filled = Object.values(answers).filter((v) => v.length > 0).length;
  if (filled === 0) {
    return Response.json({ error: "Please fill at least one field before submitting." }, { status: 400 });
  }

  const status = submissionStatus(entryDate);
  const remarks = (body.remarks ?? "").toString().trim();

  const saved = await saveEntry({ employee: user, entryDate, answers, remarks, status });

  const sheet = await pushEntryToSheet({
    department: saved.department,
    employeeName: saved.employeeName,
    entryDate: saved.entryDate,
    status: saved.status,
    remarks: saved.remarks,
    answers: saved.answers,
  });

  await markEntrySynced(saved.id, sheet.ok, sheet.error);
  invalidateSheetCache();

  return Response.json({ entry: { ...saved, sheetSynced: sheet.ok }, sheet });
}
