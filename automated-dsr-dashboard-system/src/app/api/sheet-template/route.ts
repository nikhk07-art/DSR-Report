import {
  DEPARTMENT_LIST,
  getDepartment,
  MASTER_SHEET_HEADERS,
  MASTER_TAB,
  sheetHeadersFor,
} from "@/lib/departments";
import { toCsv } from "@/lib/sheets";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const department = url.searchParams.get("department") ?? "";

  if (!department || department === "master") {
    return new Response(toCsv(MASTER_SHEET_HEADERS, []), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${MASTER_TAB}.csv"`,
      },
    });
  }

  const known = DEPARTMENT_LIST.some((d) => d.key === department);
  if (!known) return Response.json({ error: "Unknown department" }, { status: 404 });

  const dept = getDepartment(department);
  return new Response(toCsv(sheetHeadersFor(dept), []), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${dept.sheetTab}.csv"`,
    },
  });
}
