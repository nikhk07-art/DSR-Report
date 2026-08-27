import { getCurrentUser } from "@/lib/session";
import { listAllEntries } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });
  if (user.role !== "admin") return Response.json({ error: "Admin only" }, { status: 403 });

  const url = new URL(request.url);
  const department = url.searchParams.get("department");
  const employeeId = url.searchParams.get("employeeId");
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");

  let entries = await listAllEntries();
  if (department && department !== "all") entries = entries.filter((e) => e.department === department);
  if (employeeId && employeeId !== "all") {
    entries = entries.filter((e) => String(e.employeeId) === employeeId);
  }
  if (from) entries = entries.filter((e) => e.entryDate >= from);
  if (to) entries = entries.filter((e) => e.entryDate <= to);

  return Response.json({ entries });
}
