import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { dsrEntries } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";
import { hasVaultAccess } from "@/lib/vault";
import { isDbEnabled } from "@/lib/mode";
import { fetchMasterRows, groupMasterRows } from "@/lib/sheet-read";
import { listEmployees } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });
  if (user.role !== "admin") return Response.json({ error: "Admin only" }, { status: 403 });
  if (!(await hasVaultAccess(user.id))) {
    return Response.json({ error: "Unlock the vault first." }, { status: 403 });
  }

  if (!isDbEnabled()) {
    return Response.json({
      ok: true,
      message: "Google Sheet mode — the sheet is already the live data source, nothing to restore.",
    });
  }

  const result = await fetchMasterRows();
  if (!result.ok) return Response.json({ error: result.error }, { status: 502 });

  const staff = await listEmployees();
  const byName = new Map(staff.map((s) => [s.name.trim().toLowerCase(), s]));
  const grouped = groupMasterRows(result.rows, (name) => byName.get(name.trim().toLowerCase())?.department);

  let restored = 0;
  let skipped = 0;

  for (const item of grouped) {
    const person = byName.get(item.employeeName.trim().toLowerCase());
    if (!person || Object.keys(item.answers).length === 0) {
      skipped++;
      continue;
    }

    const existing = await db
      .select({ id: dsrEntries.id })
      .from(dsrEntries)
      .where(and(eq(dsrEntries.employeeId, person.id), eq(dsrEntries.entryDate, item.entryDate)))
      .limit(1);

    if (existing.length) {
      skipped++;
      continue; // never overwrite newer portal data
    }

    await db.insert(dsrEntries).values({
      employeeId: person.id,
      employeeName: person.name,
      department: person.department,
      entryDate: item.entryDate,
      answers: item.answers,
      status: item.status || "Restored",
      remarks: item.remarks ?? "",
      sheetSynced: true,
      sheetSyncedAt: new Date(),
    });
    restored++;
  }

  return Response.json({
    ok: true,
    message: `Restored ${restored} DSR${restored === 1 ? "" : "s"} from the Google Sheet${
      skipped ? `, ${skipped} already present or unmatched` : ""
    }.`,
    restored,
    skipped,
  });
}
