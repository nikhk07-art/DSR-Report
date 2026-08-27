import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { listEmployees } from "@/lib/store";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  let list;
  try {
    list = await listEmployees();
  } catch {
    redirect("/setup");
  }

  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <LoginForm
      employees={list.map((e) => ({
        slug: e.slug,
        name: e.name,
        department: e.department,
        designation: e.designation,
        role: e.role,
      }))}
    />
  );
}
