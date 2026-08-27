import {
  getDepartment,
  MASTER_SHEET_HEADERS,
  sheetHeadersFor,
  SHEET_FILE_NAME,
} from "@/lib/departments";
import { getCurrentUser } from "@/lib/session";
import { toCsv } from "@/lib/sheets";
import { listAllEntries, listEntriesForEmployee } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });

  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") ?? "mine";
  const department = url.searchParams.get("department") ?? "";
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");

  const mine = scope === "mine" || user.role !== "admin";
  let rows = mine ? await listEntriesForEmployee(user.id) : await listAllEntries();

  if (department && department !== "all") rows = rows.filter((r) => r.department === department);
  if (from) rows = rows.filter((r) => r.entryDate >= from);
  if (to) rows = rows.filter((r) => r.entryDate <= to);
  rows = [...rows].sort((a, b) => a.entryDate.localeCompare(b.entryDate));

  const singleDepartment =
    department && department !== "all" ? department : mine ? user.department : "";

  let csv: string;
  let fileName: string;

  if (singleDepartment) {
    const dept = getDepartment(singleDepartment);
    const headers = sheetHeadersFor(dept);
    const data = rows
      .filter((r) => r.department === dept.key)
      .map((r) => [
        r.updatedAt,
        r.entryDate,
        r.employeeName,
        dept.name,
        r.status,
        ...dept.fields.map((f) => r.answers?.[f.key] ?? ""),
        r.remarks ?? "",
      ]);
    csv = toCsv(headers, data);
    fileName = `${dept.sheetTab}.csv`;
  } else {
    const data: string[][] = [];
    for (const r of rows) {
      const dept = getDepartment(r.department);
      for (const field of dept.fields) {
        data.push([
          r.updatedAt,
          r.entryDate,
          r.employeeName,
          dept.name,
          r.status,
          field.label.replace(/^\d+\.\s*/, ""),
          r.answers?.[field.key] ?? "",
        ]);
      }
    }
    csv = toCsv(MASTER_SHEET_HEADERS, data);
    fileName = `${SHEET_FILE_NAME}_All_DSR_Master.csv`;
  }

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}
