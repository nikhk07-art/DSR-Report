import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getCurrentUser } from "@/lib/session";
import { listAllEntries, listEmployees } from "@/lib/store";
import { todayIso } from "@/lib/dates";
import AdminBoard from "./AdminBoard";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/dashboard");

  let staff;
  let rows;
  try {
    [staff, rows] = await Promise.all([listEmployees(), listAllEntries()]);
  } catch {
    redirect("/setup");
  }

  const entries = rows.map((r) => ({
    id: r.id,
    employeeId: r.employeeId,
    employeeName: r.employeeName,
    department: r.department,
    entryDate: r.entryDate,
    status: r.status,
    remarks: r.remarks,
    answers: r.answers ?? {},
    sheetSynced: r.sheetSynced,
  }));

  const staffList = staff.map((s) => ({
    id: s.id,
    name: s.name,
    department: s.department,
    designation: s.designation,
    role: s.role,
  }));

  return (
    <AppShell
      user={{
        name: user.name,
        department: user.department,
        designation: user.designation,
        role: user.role,
      }}
    >
      <AdminBoard staff={staffList} entries={entries} today={todayIso()} />
    </AppShell>
  );
}
