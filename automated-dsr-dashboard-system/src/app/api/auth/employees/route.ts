import { listEmployees } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await listEmployees();
  return Response.json({
    employees: rows.map((e) => ({
      id: e.id,
      name: e.name,
      slug: e.slug,
      department: e.department,
      designation: e.designation,
      role: e.role,
    })),
  });
}
