import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getCurrentUser } from "@/lib/session";
import { listEntriesForEmployee } from "@/lib/store";
import { todayIso } from "@/lib/dates";
import DsrForm from "./DsrForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function DsrPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; edit?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const today = todayIso();

  let recent;
  try {
    recent = await listEntriesForEmployee(user.id);
  } catch {
    redirect("/setup");
  }

  const existing: Record<
    string,
    { answers: Record<string, string>; remarks: string; status: string }
  > = {};
  for (const row of recent) {
    existing[row.entryDate] = {
      answers: row.answers ?? {},
      remarks: row.remarks ?? "",
      status: row.status,
    };
  }

  return (
    <AppShell
      user={{
        name: user.name,
        department: user.department,
        designation: user.designation,
        role: user.role,
      }}
    >
      <DsrForm
        employeeName={user.name}
        department={user.department}
        today={today}
        existing={existing}
        initialDate={params.date && params.date <= today ? params.date : today}
        startInEdit={params.edit === "1"}
      />
    </AppShell>
  );
}
