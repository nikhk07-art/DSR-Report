import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { dsrEntries, employees } from "@/db/schema";
import { EMPLOYEE_SEED } from "@/lib/employees";
import { isDbEnabled } from "@/lib/mode";
import { ensureSeed } from "@/lib/seed";
import { fetchMasterRows, groupMasterRows } from "@/lib/sheet-read";

export type StoreEmployee = {
  id: number;
  name: string;
  slug: string;
  department: string;
  designation: string;
  role: string;
  pin: string;
  active: boolean;
};

export type StoreEntry = {
  id: number;
  employeeId: number;
  employeeName: string;
  department: string;
  entryDate: string;
  status: string;
  remarks: string;
  answers: Record<string, string>;
  sheetSynced: boolean;
  updatedAt: string;
};

/* ------------------------------------------------------------------ */
/* Employees                                                           */
/* ------------------------------------------------------------------ */

/** Stable ids for sheet mode: position in the static roster. */
function staticEmployees(): StoreEmployee[] {
  return EMPLOYEE_SEED.map((emp, index) => ({
    id: index + 1,
    name: emp.name,
    slug: emp.slug,
    department: emp.department,
    designation: emp.designation,
    role: emp.role,
    pin: emp.pin,
    active: true,
  }));
}

export async function listEmployees(): Promise<StoreEmployee[]> {
  if (!isDbEnabled()) return staticEmployees();
  await ensureSeed();
  const rows = await db
    .select()
    .from(employees)
    .where(eq(employees.active, true))
    .orderBy(asc(employees.name));
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    department: r.department,
    designation: r.designation,
    role: r.role,
    pin: r.pin,
    active: r.active,
  }));
}

export async function getEmployeeBySlug(slug: string): Promise<StoreEmployee | null> {
  const list = await listEmployees();
  return list.find((e) => e.slug === slug) ?? null;
}

export async function getEmployeeById(id: number): Promise<StoreEmployee | null> {
  const list = await listEmployees();
  return list.find((e) => e.id === id) ?? null;
}

/* ------------------------------------------------------------------ */
/* DSR entries                                                         */
/* ------------------------------------------------------------------ */

let sheetCache: { at: number; entries: StoreEntry[] } | null = null;
const SHEET_TTL_MS = 8000;

export function invalidateSheetCache() {
  sheetCache = null;
}

async function sheetEntries(): Promise<StoreEntry[]> {
  if (sheetCache && Date.now() - sheetCache.at < SHEET_TTL_MS) return sheetCache.entries;

  const staff = staticEmployees();
  const byName = new Map(staff.map((s) => [s.name.trim().toLowerCase(), s]));
  const result = await fetchMasterRows();
  if (!result.ok) {
    // Never break the dashboard because the sheet is unreachable.
    return sheetCache?.entries ?? [];
  }

  const grouped = groupMasterRows(result.rows, (name) => {
    return byName.get(name.trim().toLowerCase())?.department;
  });

  const entries: StoreEntry[] = grouped.map((g, index) => {
    const person = byName.get(g.employeeName.trim().toLowerCase());
    return {
      id: index + 1,
      employeeId: person?.id ?? 0,
      employeeName: person?.name ?? g.employeeName,
      department: g.department,
      entryDate: g.entryDate,
      status: g.status,
      remarks: g.remarks,
      answers: g.answers,
      sheetSynced: true,
      updatedAt: g.updatedAt,
    };
  });

  sheetCache = { at: Date.now(), entries };
  return entries;
}

function mapDbEntry(r: typeof dsrEntries.$inferSelect): StoreEntry {
  return {
    id: r.id,
    employeeId: r.employeeId,
    employeeName: r.employeeName,
    department: r.department,
    entryDate: r.entryDate,
    status: r.status,
    remarks: r.remarks,
    answers: r.answers ?? {},
    sheetSynced: r.sheetSynced,
    updatedAt: r.updatedAt.toISOString(),
  };
}

export async function listAllEntries(): Promise<StoreEntry[]> {
  if (!isDbEnabled()) return sheetEntries();
  const rows = await db
    .select()
    .from(dsrEntries)
    .orderBy(desc(dsrEntries.entryDate), desc(dsrEntries.id));
  return rows.map(mapDbEntry);
}

export async function listEntriesForEmployee(employeeId: number): Promise<StoreEntry[]> {
  if (!isDbEnabled()) {
    const all = await sheetEntries();
    return all.filter((e) => e.employeeId === employeeId);
  }
  const rows = await db
    .select()
    .from(dsrEntries)
    .where(eq(dsrEntries.employeeId, employeeId))
    .orderBy(desc(dsrEntries.entryDate));
  return rows.map(mapDbEntry);
}

export async function saveEntry(input: {
  employee: StoreEmployee;
  entryDate: string;
  answers: Record<string, string>;
  remarks: string;
  status: string;
}): Promise<StoreEntry> {
  const { employee, entryDate, answers, remarks, status } = input;

  if (!isDbEnabled()) {
    invalidateSheetCache();
    return {
      id: 0,
      employeeId: employee.id,
      employeeName: employee.name,
      department: employee.department,
      entryDate,
      status,
      remarks,
      answers,
      sheetSynced: false,
      updatedAt: new Date().toISOString(),
    };
  }

  const [saved] = await db
    .insert(dsrEntries)
    .values({
      employeeId: employee.id,
      employeeName: employee.name,
      department: employee.department,
      entryDate,
      answers,
      status,
      remarks,
    })
    .onConflictDoUpdate({
      target: [dsrEntries.employeeId, dsrEntries.entryDate],
      set: { answers, status, remarks, updatedAt: new Date(), sheetSynced: false },
    })
    .returning();

  return mapDbEntry(saved);
}

export async function markEntrySynced(id: number, ok: boolean, error?: string): Promise<void> {
  if (!isDbEnabled() || !id) return;
  await db
    .update(dsrEntries)
    .set({
      sheetSynced: ok,
      sheetSyncedAt: ok ? new Date() : null,
      sheetError: ok ? null : (error ?? null),
    })
    .where(eq(dsrEntries.id, id));
}

export async function getEntry(
  employeeId: number,
  entryDate: string,
): Promise<StoreEntry | null> {
  if (!isDbEnabled()) {
    const all = await sheetEntries();
    return all.find((e) => e.employeeId === employeeId && e.entryDate === entryDate) ?? null;
  }
  const rows = await db
    .select()
    .from(dsrEntries)
    .where(and(eq(dsrEntries.employeeId, employeeId), eq(dsrEntries.entryDate, entryDate)))
    .limit(1);
  return rows[0] ? mapDbEntry(rows[0]) : null;
}
